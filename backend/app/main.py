from fastapi import FastAPI
from app.api import groups, schedules

app = FastAPI(
    title="PolytechStudent API",
    version="0.1.0",
)

app.include_router(groups.router, prefix="/api/v1")
app.include_router(schedules.router, prefix="/api/v1")

@app.get("/health")
async def health():
    return {"status": "ok"}