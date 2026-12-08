import datetime as dt

from fastapi import APIRouter, HTTPException
from app.integrations.mospoly.storage import load_schedule, load_groups
from app.schemas.schedule import Lesson, Teacher, Auditory
from app.schemas.schedule import Lesson
from app.services.schedule import filter_schedule_by_date

router = APIRouter(
    prefix="/groups",
    tags=["Schedules"],
)


@router.get("/{group}/schedule", response_model=list[Lesson])
def get_schedule(
    group: str,
    session: bool = False,
    date: dt.date | None = None,
) -> list[dict]:
    groups = load_groups()
    
    if groups is None:
        raise HTTPException(
            status_code=503,
            detail="Groups data is unavailable"
        )

    if group not in groups:
        raise HTTPException(
            status_code=404,
            detail="Group not found"
        )
    
    schedule = load_schedule(group=group, session=session)

    if schedule is None:
        raise HTTPException(
            status_code=404,
            detail="Group schedule is unavailable"
        )
    
    lessons = [
        Lesson.model_validate(lesson)
        for lesson in schedule
    ]
    
    if date is not None:
        lessons = filter_schedule_by_date(lessons, date)

    return lessons