import requests
import json


def parse_schedule(url, headers, params):
    # request = requests.get(url, headers=headers, params=params).json()
    with open("241-131_example.json", "r", encoding="utf-8") as file:
        request = json.load(file)
    out = {}
    for i in range(1, len(request["grid"]) + 1):
        day = {}
        for j in range(1, 7):
            new = {}
            curr = request["grid"][str(i)][str(j)]
            # print(curr)
            if curr:
                curr = curr[0]
                new["num"] = j
                new["sbj"] = curr["sbj"]
                new["dts"] = curr["dts"]
                new["df"] = curr["df"]
                new["dt"] = curr["dt"]
                new["teachers"] = curr["teachers"]
                new["auditories"] = curr["auditories"]
                new["shortRooms"] = curr["shortRooms"]
                new["type"] = curr["type"]
                new["location"] = curr["location"]
                new["week"] = curr["week"]
                new["e_link"] = curr["e_link"]
            day[j] = new
        out[i] = day
    return out


            


def get_schedule(url, headers, params):
    data = parse_schedule(url, headers=headers, params=params)
    # print(data)
    for slots in data["grid"].items():
    
        for j in range(1, 7):
            curr = data[i][j]
            if curr:
                print(curr["num"])
                print(curr["sbj"])
                print(*[teacher["name"] for teacher in curr["teachers"]], sep=", ")
                print(*[auditory["title"] for auditory in curr["auditories"]], sep=", ")
                print()
        print("\n")


weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

url = "https://rasp.dmami.ru/site/group"
headers = {
    "Referer": "https://rasp.dmami.ru/site/",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36"
}
params = {
    "group": "241-131",
    "session": 0
}

get_schedule(url, headers=headers, params=params)
