from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api import album, content
from core.config import config

app = FastAPI(title=config.app_name)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(album.router, prefix="/api/v1")
app.include_router(content.public_router, prefix="/api/v1")
app.include_router(content.admin_router, prefix="/api/v1")


@app.get("/health", include_in_schema=False)
def health():
    return {"status": "ok"}
