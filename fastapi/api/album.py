from functools import lru_cache
from secrets import compare_digest
from typing import Annotated, Literal

from fastapi import (
    Request,
    APIRouter,
    Depends,
    File,
    Form,
    Header,
    HTTPException,
    Response,
    UploadFile,
)
from fastapi.responses import FileResponse
from fastapi.routing import APIRoute

from core.config import config
from services.album_service import AlbumService
from pydantic import BaseModel, Field
from datetime import date as CalendarDate


class OwnerWriteRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def guarded(request: Request):
            # Reject unauthorized uploads before multipart files are parsed/spooled.
            if request.method in ("POST", "PUT", "PATCH", "DELETE"):
                require_album_owner(
                    request.headers.get(
                        "X-Admin-Key", request.headers.get("X-Album-Key", "")
                    )
                )
            return await handler(request)

        return guarded


router = APIRouter(prefix="/album", tags=["album"], route_class=OwnerWriteRoute)


@lru_cache
def get_album_service():
    return AlbumService(config.album_data_dir)


def require_album_owner(
    x_album_key: Annotated[str, Header()] = "",
    x_admin_key: Annotated[str, Header()] = "",
):
    key = config.admin_write_key or config.album_write_key
    if not key:
        raise HTTPException(
            503, "Set ADMIN_WRITE_KEY on the API to enable the admin portal."
        )
    if not compare_digest((x_admin_key or x_album_key).encode(), key.encode()):
        raise HTTPException(401, "The admin key is incorrect.")


@router.get("")
def list_entries(service=Depends(get_album_service)):
    return service.list_entries()


@router.get("/owner", dependencies=[Depends(require_album_owner)])
def verify_owner():
    return {"ok": True}


@router.get("/{entry_id}")
def get_entry(entry_id: str, service=Depends(get_album_service)):
    return service.get_entry(entry_id)


@router.get("/{entry_id}/images/{photo_id}")
def get_image(entry_id: str, photo_id: str, service=Depends(get_album_service)):
    path, mime = service.image(entry_id, photo_id)
    return FileResponse(
        path,
        media_type=mime,
        headers={
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=3600",
        },
    )


@router.post("", status_code=201, dependencies=[Depends(require_album_owner)])
def create_entries(
    files: Annotated[list[UploadFile], File()],
    title: Annotated[str, Form()],
    date: Annotated[str, Form()],
    caption: Annotated[str, Form()] = "",
    mode: Annotated[Literal["set", "individual"], Form()] = "set",
    alt_texts: Annotated[str, Form()] = "[]",
    service=Depends(get_album_service),
):
    return service.create(files, title, caption, date, mode, alt_texts)


@router.delete(
    "/{entry_id}", status_code=204, dependencies=[Depends(require_album_owner)]
)
def delete_entry(entry_id: str, service=Depends(get_album_service)):
    service.delete(entry_id)
    return Response(status_code=204)


class AlbumMetadata(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    caption: str = Field(max_length=3000)
    date: CalendarDate
    alt_texts: list[str]


@router.patch("/{entry_id}", dependencies=[Depends(require_album_owner)])
def edit_metadata(
    entry_id: str, metadata: AlbumMetadata, service=Depends(get_album_service)
):
    return service.update(
        entry_id,
        metadata.title,
        metadata.caption,
        metadata.date.isoformat(),
        metadata.alt_texts,
    )
