from pydantic import BaseModel, Field
import datetime as dt


class Teacher(BaseModel):
    id: int
    name: str


class Auditory(BaseModel):
    title: str
    color: str


class Lesson(BaseModel):
    lesson_number: int = Field(ge=1)
    subject: str
    dts: str
    starting_date: dt.date
    ending_date: dt.date
    teacher: str
    teachers: list[Teacher] = Field(default_factory=list)
    auditories: list[Auditory] = Field(default_factory=list)
    shortRooms: list[str] = Field(default_factory=list)
    type_: str = Field(alias="type")
    location: str
    week: str | None
    e_link: str | None
    weekday: int = Field(ge=1, le=7)
    date: dt.date | None
    