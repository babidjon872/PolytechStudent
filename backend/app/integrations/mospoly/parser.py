import json
from datetime import date


def parse_groups(html: str) -> dict:
    raw_json = html.split("var globalListGroups = ", 1)[1]
    raw_json = raw_json.split(".groups;", 1)[0]

    return json.loads(raw_json)

def get_groups(data: dict) -> list[str]:
    return sorted(data["groups"])

def parse_schedule(group_data: dict) -> list[dict]:
    result = []

    for day, classes in group_data["grid"].items():
        if day.isdigit():
            weekday = int(day)

            if not 1 <= weekday <= 7:
                raise ValueError(f"Некорректный день недели: {day}")

            lesson_date = None
        else:
            parsed_date = date.fromisoformat(day)
            weekday = parsed_date.isoweekday()
            lesson_date = parsed_date.isoformat()

        for lesson_number, lessons in classes.items():
            for lesson in lessons:
                normalized = {
                    "lesson_number": int(lesson_number),
                    "subject": lesson["sbj"],
                    "dts": lesson["dts"],
                    "starting_date": lesson["df"],
                    "ending_date": lesson["dt"],
                    "teacher": lesson["teacher"],
                    "teachers": lesson.get("teachers", []),
                    "auditories": lesson["auditories"],
                    "shortRooms": lesson["shortRooms"],
                    "type": lesson["type"],
                    "location": lesson["location"],
                    "week": lesson.get("week"),
                    "e_link": lesson["e_link"],
                    "weekday": weekday,
                    "date": lesson_date
                }

                result.append(normalized)

    return result

# def get_group_schedule(data: dict, group: str) -> dict:
#     return data["contents"][group]

# if __name__ == "__main__":
#     from pprint import pprint
#     from app.integrations.mospoly.storage import load_semester

#     data = load_semester()
#     group_data = get_group_schedule(data, "241-131")
#     lessons = parse_schedule(group_data)

#     pprint(lessons)
#     print(len(lessons))