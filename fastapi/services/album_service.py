"""Public photo entries with owner-only writes and durable local storage."""

import json
import shutil
from datetime import date, datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException
from sqlalchemy import JSON, String, create_engine, select
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column

MAX_FILES = 30
MAX_FILE_BYTES = 12 * 1024 * 1024
MAX_TOTAL_BYTES = 100 * 1024 * 1024


class AlbumBase(DeclarativeBase):
    pass


class AlbumEntry(AlbumBase):
    __tablename__ = "album_entries"
    id: Mapped[str] = mapped_column(String, primary_key=True)
    title: Mapped[str] = mapped_column(String)
    caption: Mapped[str] = mapped_column(String)
    date: Mapped[str] = mapped_column(String)
    created_at: Mapped[str] = mapped_column(String)
    photos: Mapped[list] = mapped_column(JSON)


def image_format(header):
    if header.startswith(b"\xff\xd8\xff"):
        return "jpg", "image/jpeg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png", "image/png"
    if header[:6] in (b"GIF87a", b"GIF89a"):
        return "gif", "image/gif"
    if header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "webp", "image/webp"
    raise HTTPException(
        422, "Use JPEG, PNG, GIF or WebP images. SVG files are not supported."
    )


class AlbumService:
    def __init__(self, directory):
        self.directory = Path(directory)
        self.directory.mkdir(parents=True, exist_ok=True)
        self.engine = create_engine(
            f"sqlite:///{self.directory / 'album.db'}",
            connect_args={"check_same_thread": False},
        )
        AlbumBase.metadata.create_all(self.engine)

    @staticmethod
    def serialize(entry):
        return {
            "id": entry.id,
            "title": entry.title,
            "caption": entry.caption,
            "date": entry.date,
            "created_at": entry.created_at,
            "photos": [
                {
                    "id": photo["id"],
                    "alt": photo["alt"],
                    "url": f"/api/v1/album/{entry.id}/images/{photo['id']}",
                }
                for photo in entry.photos
            ],
        }

    def list_entries(self):
        with Session(self.engine) as session:
            return [
                self.serialize(entry)
                for entry in session.scalars(
                    select(AlbumEntry).order_by(
                        AlbumEntry.date.desc(),
                        AlbumEntry.created_at.desc(),
                        AlbumEntry.id.desc(),
                    )
                )
            ]

    def get_entry(self, entry_id):
        with Session(self.engine) as session:
            entry = session.get(AlbumEntry, entry_id)
            if not entry:
                raise HTTPException(404, "Album entry not found")
            return self.serialize(entry)

    def image(self, entry_id, photo_id):
        with Session(self.engine) as session:
            entry = session.get(AlbumEntry, entry_id)
            photo = (
                next((photo for photo in entry.photos if photo["id"] == photo_id), None)
                if entry
                else None
            )
            if not photo:
                raise HTTPException(404, "Photo not found")
            path = self.directory / entry.id / photo["filename"]
            if not path.is_file():
                raise HTTPException(404, "Photo not found")
            return path, photo["mime"]

    def create(self, files, title, caption, entry_date, mode, alt_texts):
        title, caption = title.strip(), caption.strip()
        if not title or len(title) > 120 or len(caption) > 3000:
            raise HTTPException(
                422,
                "Add a title of up to 120 characters and a caption of up to 3000 characters.",
            )
        try:
            if date.fromisoformat(entry_date).isoformat() != entry_date:
                raise ValueError()
            alts = json.loads(alt_texts)
            if (
                not isinstance(alts, list)
                or len(alts) != len(files)
                or any(not isinstance(alt, str) or len(alt) > 500 for alt in alts)
            ):
                raise ValueError()
        except (ValueError, TypeError):
            raise HTTPException(
                422, "Use a YYYY-MM-DD date and one description per photo."
            )
        if mode not in ("set", "individual") or not 1 <= len(files) <= MAX_FILES:
            raise HTTPException(422, "Choose 1–30 photos and a valid grouping mode.")
        total = 0
        directories = []
        entries = []
        try:
            for index, upload in enumerate(files):
                if index == 0 or mode == "individual":
                    entry = AlbumEntry(
                        id=uuid4().hex,
                        title=title
                        if mode == "set"
                        else f"{title} ({index + 1})"
                        if len(files) > 1
                        else title,
                        caption=caption,
                        date=entry_date,
                        created_at=datetime.now(timezone.utc).isoformat(),
                        photos=[],
                    )
                    entries.append(entry)
                    folder = self.directory / entry.id
                    folder.mkdir()
                    directories.append(folder)
                header = upload.file.read(16)
                extension, mime = image_format(header)
                photo_id = uuid4().hex
                filename = f"{photo_id}.{extension}"
                size = 0
                with (folder / filename).open("wb") as output:
                    chunk = header
                    while chunk:
                        size += len(chunk)
                        total += len(chunk)
                        if size > MAX_FILE_BYTES or total > MAX_TOTAL_BYTES:
                            raise HTTPException(
                                413, "Limit: 12 MB per photo and 100 MB per upload."
                            )
                        output.write(chunk)
                        chunk = upload.file.read(64 * 1024)
                entry.photos = [
                    *entry.photos,
                    {
                        "id": photo_id,
                        "filename": filename,
                        "mime": mime,
                        "alt": alts[index].strip() or f"{title}, photo {index + 1}",
                    },
                ]
            with Session(self.engine, expire_on_commit=False) as session:
                session.add_all(entries)
                session.commit()
                return [self.serialize(entry) for entry in entries]
        except Exception:
            for folder in directories:
                shutil.rmtree(folder, ignore_errors=True)
            raise

    def delete(self, entry_id):
        with Session(self.engine) as session:
            entry = session.get(AlbumEntry, entry_id)
            if not entry:
                raise HTTPException(404, "Album entry not found")
            session.delete(entry)
            session.commit()
        shutil.rmtree(self.directory / entry_id, ignore_errors=True)

    def update(self, entry_id, title, caption, entry_date, alts):
        if not title.strip():
            raise HTTPException(422, "Title must not be blank")
        with Session(self.engine, expire_on_commit=False) as session:
            entry = session.get(AlbumEntry, entry_id)
            if not entry:
                raise HTTPException(404, "Album entry not found")
            if len(alts) != len(entry.photos) or any(len(alt) > 500 for alt in alts):
                raise HTTPException(
                    422, "Add a description of up to 500 characters per photo"
                )
            entry.title, entry.caption, entry.date = title.strip(), caption, entry_date
            entry.photos = [
                {**photo, "alt": alt.strip() or title.strip()}
                for photo, alt in zip(entry.photos, alts)
            ]
            session.commit()
            return self.serialize(entry)
