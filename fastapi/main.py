from fastapi import FastAPI 
from fastapi.middleware.cors import CORSMiddleware

from api import event
from core.config import config
from db.schema import Base, engine

# create metadata
Base.metadata.create_all(bind=engine)

# init app
app = FastAPI(title=config.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001", "http://localhost:3000"],  # TODO: Tighten security Cheif
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(event.router, prefix="/api/v1")
