from datetime import date, datetime
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import read_json, write_json
from models import LoginData, EventCreate, RegistrationCreate

app = FastAPI(title="Volunteer API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://danil228811.github.io"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def home():
    return {"message": "Volunteer API is running"}

def current_user(user_id: int):
    user = next((u for u in read_json("users.json") if u["id"] == user_id), None)
    if user is None:
        raise HTTPException(status_code=401, detail="Пользователь не найден")
    return user

@app.post("/login")
async def login(data: LoginData):
    users = read_json("users.json")
    user = next((u for u in users if u["name"] == data.name and u["passwordHash"] == data.passwordHash), None)
    if user is None:
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    return {"user": {"id": user["id"], "name": user["name"], "role": user["role"]}}

@app.get("/events")
async def get_events():
    return read_json("events.json")

@app.get("/events/my")
async def get_my_events(x_user_id: int | None = Header(default=None)):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")
    user = current_user(x_user_id)
    if user["role"] != "organizer":
        raise HTTPException(status_code=403, detail="Доступ только для организатора")
    return [e for e in read_json("events.json") if e["organizer_id"] == user["id"]]

@app.post("/events")
async def create_event(data: EventCreate, x_user_id: int | None = Header(default=None)):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")
    user = current_user(x_user_id)
    if user["role"] != "organizer":
        raise HTTPException(status_code=403, detail="Создавать мероприятия может только организатор")
    if data.eventDate < date.today():
        raise HTTPException(status_code=400, detail="Нельзя создать мероприятие на прошедшую дату")
    events = read_json("events.json")
    event = {
        "id": max((e["id"] for e in events), default=0) + 1,
        "title": data.title,
        "description": data.description,
        "eventDate": data.eventDate.isoformat(),
        "location": data.location,
        "participantLimit": data.participantLimit,
        "registeredCount": 0,
        "status": "active",
        "organizer_id": user["id"],
    }
    events.append(event)
    write_json("events.json", events)
    return event

@app.get("/registrations/my")
async def get_my_registrations(x_user_id: int | None = Header(default=None)):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")
    user = current_user(x_user_id)
    return [{"event_id": r["event_id"]} for r in read_json("registrations.json") if r["user_id"] == user["id"]]

@app.get("/registrations/my-events")
async def get_my_registered_events(x_user_id: int | None = Header(default=None)):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")
    user = current_user(x_user_id)
    ids = {r["event_id"] for r in read_json("registrations.json") if r["user_id"] == user["id"]}
    return [e for e in read_json("events.json") if e["id"] in ids]

@app.post("/registrations")
async def register(data: RegistrationCreate, x_user_id: int | None = Header(default=None)):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")
    user = current_user(x_user_id)
    if user["role"] != "volunteer":
        raise HTTPException(status_code=403, detail="Записываться могут только волонтёры")
    events = read_json("events.json")
    event = next((e for e in events if e["id"] == data.event_id), None)
    if event is None:
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")
    registrations = read_json("registrations.json")
    if any(r["event_id"] == data.event_id and r["user_id"] == user["id"] for r in registrations):
        raise HTTPException(status_code=400, detail="Вы уже записаны на это мероприятие")
    if event["registeredCount"] >= event["participantLimit"]:
        raise HTTPException(status_code=400, detail="Свободных мест нет")
    registrations.append({
        "id": max((r["id"] for r in registrations), default=0) + 1,
        "submissionTime": datetime.now().isoformat(),
        "event_id": data.event_id,
        "user_id": user["id"],
    })
    event["registeredCount"] += 1
    write_json("registrations.json", registrations)
    write_json("events.json", events)
    return {"message": "Вы успешно записались"}


@app.delete("/registrations/{event_id}")
async def unregister(
    event_id: int,
    x_user_id: int | None = Header(default=None)
):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")

    user = current_user(x_user_id)

    if user["role"] != "volunteer":
        raise HTTPException(
            status_code=403,
            detail="Отписываться могут только волонтёры"
        )

    events = read_json("events.json")
    event = next((e for e in events if e["id"] == event_id), None)

    if event is None:
        raise HTTPException(status_code=404, detail="Мероприятие не найдено")

    registrations = read_json("registrations.json")

    registration = next(
        (
            r for r in registrations
            if r["event_id"] == event_id and r["user_id"] == user["id"]
        ),
        None
    )

    if registration is None:
        raise HTTPException(
            status_code=400,
            detail="Вы не записаны на это мероприятие"
        )

    registrations = [
        r for r in registrations if r["id"] != registration["id"]
    ]

    event["registeredCount"] = max(0, event["registeredCount"] - 1)

    write_json("registrations.json", registrations)
    write_json("events.json", events)

    return {"message": "Вы успешно отписались"}


@app.delete("/events/{event_id}")
async def delete_event(
    event_id: int,
    x_user_id: int | None = Header(default=None)
):
    if x_user_id is None:
        raise HTTPException(status_code=401, detail="Не передан пользователь")

    user = current_user(x_user_id)

    if user["role"] != "organizer":
        raise HTTPException(
            status_code=403,
            detail="Удалять мероприятия может только организатор"
        )

    events = read_json("events.json")

    event = next(
        (
            e for e in events
            if e["id"] == event_id and e["organizer_id"] == user["id"]
        ),
        None
    )

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Мероприятие не найдено или принадлежит другому организатору"
        )

    events = [e for e in events if e["id"] != event_id]

    registrations = read_json("registrations.json")
    registrations = [
        r for r in registrations if r["event_id"] != event_id
    ]

    write_json("events.json", events)
    write_json("registrations.json", registrations)

    return {"message": "Мероприятие успешно удалено"}
