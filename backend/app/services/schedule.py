from app.schemas.schedule import Lesson
from datetime import datetime as dt


def filter_schedule_by_date(
    schedule: list[Lesson],
    target_date: dt.date,
) -> list[Lesson]:
    result = []
    weekday = target_date.isoweekday()

    for lesson in schedule:
        if lesson.date is not None:
            if lesson.date == target_date:
                result.append(lesson)
            continue
        
        if not lesson.starting_date <= target_date <= lesson.ending_date:
            continue

        if lesson.weekday != weekday:
            continue

        result.append(lesson)

    return sorted(result, key=lambda lesson: lesson.lesson_number)
