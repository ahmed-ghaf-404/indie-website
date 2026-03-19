from datetime import datetime
from fastapi import APIRouter, Depends

from db.schema import SessionLocal
from model.event import EventCreate, EventRead
from services.event_service import EventService


router = APIRouter()


def get_service() -> EventService:
    return EventService(session=SessionLocal())

@router.get("/events", response_model=list[EventRead])
def get_events(service: EventService = Depends(get_service)): 
    return service.get_events()

@router.get("/events/{id}", response_model=EventRead)
def get_event(id: int, service: EventService = Depends(get_service)): 
    return service.get_event(id)

@router.post("/events", response_model=EventCreate)
def create_events(event: EventCreate, service: EventService = Depends(get_service)):
    return service.create_event(event.name, event.date, event.description)

@router.put("/events/{id}", response_model=EventRead)
def update_event(id: int, event: EventCreate, service:EventService = Depends(get_service)):
    return service.update_event(id, event.name, event.date, event.description)
    
@router.delete("/events/{id}", response_model=EventRead)
def delete_event(id: int, service: EventService = Depends(get_service)):
    return service.delete_event(id)
