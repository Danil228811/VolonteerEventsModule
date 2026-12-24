
from datetime import date
from typing import Optional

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


class FeedbackCreate(BaseModel):
    event_id: int
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None


class AttendanceUpdate(BaseModel):
    attended: bool
