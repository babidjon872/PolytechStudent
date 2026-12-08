from pathlib import Path

from fastapi.staticfiles import StaticFiles
from app.main import app


FRONTEND_DIR = Path(__file__).resolve().parent / "frontend" / "dist"

app.mount(
    "/",
    StaticFiles(
        directory=FRONTEND_DIR,
        html=True
    ),
    name="frontend"
)