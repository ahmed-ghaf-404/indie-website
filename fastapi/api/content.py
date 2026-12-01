from contextlib import contextmanager
import json
import sqlite3
from datetime import date
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator, model_validator
from core.config import config
from api.album import require_album_owner


class Entry(BaseModel):
    slug: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=120)
    title: str = Field(min_length=1, max_length=200)
    date: date
    excerpt: str = Field(min_length=1, max_length=1000)
    body: str = Field(min_length=1, max_length=200000)
    draft: bool = True

    @field_validator("title", "excerpt", "body")
    @classmethod
    def not_blank(cls, value):
        if not value.strip():
            raise ValueError("Must not be blank")
        return value


class Task(BaseModel):
    id: str = Field(min_length=1, max_length=120)
    text: str = Field(min_length=1, max_length=200)
    done: bool = False


class Note(BaseModel):
    author: str = Field(max_length=120)
    time: str = Field(max_length=120)
    text: str = Field(max_length=2000)


class Content(BaseModel):
    revision: int = Field(ge=0)
    journal: list[Entry] = Field(max_length=2000)
    todos: list[Task] = Field(max_length=200)
    note: Note
    home: str = Field(max_length=200000)
    about: str = Field(max_length=200000)

    @model_validator(mode="after")
    def unique_ids(self):
        for items, key in [(self.journal, "slug"), (self.todos, "id")]:
            values = [getattr(item, key) for item in items]
            if len(values) != len(set(values)):
                raise ValueError(f"Duplicate {key}")
        return self


class ContentStore:
    def __init__(self, directory, seed=None):
        directory = Path(directory)
        directory.mkdir(parents=True, exist_ok=True)
        self.path = directory / "content.db"
        initial = (
            seed
            if seed is not None
            else json.loads(
                (Path(__file__).resolve().parents[1] / "content-seed.json").read_text()
            )
        )
        initial = Content.model_validate(initial).model_dump(mode="json")
        with self.connection() as db:
            db.execute(
                "CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, document TEXT NOT NULL)"
            )
            db.execute(
                "INSERT OR IGNORE INTO content VALUES (1, ?, ?)",
                (initial["revision"], json.dumps(initial)),
            )

    @contextmanager
    def connection(self):
        db = sqlite3.connect(self.path)
        try:
            with db:
                yield db
        finally:
            db.close()

    def read(self, public=False):
        with self.connection() as db:
            doc = json.loads(
                db.execute("SELECT document FROM content WHERE id=1").fetchone()[0]
            )
        if public:
            doc["journal"] = [entry for entry in doc["journal"] if not entry["draft"]]
        doc["journal"].sort(
            key=lambda entry: (entry["date"], entry["slug"]), reverse=True
        )
        return doc

    def save(self, content):
        doc = content.model_dump(mode="json")
        old_revision = doc["revision"]
        doc["revision"] += 1
        with self.connection() as db:
            result = db.execute(
                "UPDATE content SET revision=?, document=? WHERE id=1 AND revision=?",
                (doc["revision"], json.dumps(doc), old_revision),
            )
            if result.rowcount != 1:
                raise HTTPException(
                    409,
                    "Content changed in another editor. Copy your changes, then reload before saving.",
                )
        return doc


@lru_cache
def get_content_store():
    return ContentStore(config.album_data_dir)


public_router = APIRouter()
admin_router = APIRouter(prefix="/admin", dependencies=[Depends(require_album_owner)])


@public_router.get("/content")
def public_content(store=Depends(get_content_store)):
    return store.read(public=True)


@admin_router.get("/session")
def session():
    return {"ok": True}


@admin_router.get("/content")
def admin_content(store=Depends(get_content_store)):
    return store.read()


@admin_router.put("/content")
def save_content(content: Content, store=Depends(get_content_store)):
    return store.save(content)
