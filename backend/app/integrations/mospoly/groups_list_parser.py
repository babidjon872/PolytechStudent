import requests


paths_to_parse = ["https://rasp.dmami.ru/session-file.json", 
                  "https://rasp.dmami.ru/groups-list.json", 
                  "https://rasp.dmami.ru/semester.json"]


request = requests.get(url).json()
print(request)