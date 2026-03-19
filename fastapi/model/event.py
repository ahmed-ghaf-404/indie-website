from datetime import datetime
from pydantic import BaseModel

class EventCreate(BaseModel):
    name: str
    date: datetime

class EventRead(BaseModel):
    id: int
    name: str
    date: datetime

    class Config:
        orm_mode = True
