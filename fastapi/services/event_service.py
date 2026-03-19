from datetime import datetime
from fastapi import HTTPException

from sqlalchemy.orm import Session
from db.event import Event

class EventService:
    def __init__(self, session: Session):
        self._db = session

    def get_events(self) -> list[Event]:
        return self._db.query(Event).all()

    def get_event(self, id: int) -> Event | None:
        return self._db.query(Event).filter(Event.id == id).first()

    def create_event(self, name:str, date: datetime, description:str) -> Event:
        event = Event(name = name, date = date, description = description)
        self._db.add(event)
        self._db.commit()
        self._db.refresh(event)

        return event

    def update_event(self, id: int, name: str, date: datetime, description: str) -> Event | None:
        event = self.get_event(id)

        if not event:
            raise HTTPException(404, "Event not found")
        
        event.name = name
        event.date = date
        event.description = description

        self._db.commit()
        self._db.refresh(event)
        
        return event
    
    def delete_event(self, id: int) -> bool:
        event = self.get_event(id)

        if not event:
            raise HTTPException(404, "Event not found")
        
        self._db.delete(event)
        self._db.commit()

        return True
