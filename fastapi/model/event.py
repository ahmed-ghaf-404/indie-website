from datetime import datetime
from pydantic import BaseModel

class EventCreate(BaseModel):
    name: str
    date: datetime
    description: str

class EventRead(BaseModel):
    id: int
    name: str
    date: datetime
    description: str

    class Config:
        orm_mode = True
