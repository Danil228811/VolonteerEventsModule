from datetime import date
from pydantic import BaseModel, Field

class LoginData(BaseModel):
    name: str
    passwordHash: str

class EventCreate(BaseModel):
    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    eventDate: date
    location: str = Field(min_length=1)
    participantLimit: int = Field(gt=0)

class RegistrationCreate(BaseModel):
    event_id: int
