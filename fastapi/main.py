from fastapi import FastAPI 

from api import event
from core.config import config
from db.schema import Base, engine

# create metadata
Base.metadata.create_all(bind=engine)

# init app
app = FastAPI(title=config.app_name)

# Register routes
app.include_router(event.router, prefix="/api/v1")

