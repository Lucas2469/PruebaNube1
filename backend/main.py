import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import Base, engine
from routers import grupos, personas


Base.metadata.create_all(bind=engine)

MEDIA_DIR = "media"
os.makedirs(MEDIA_DIR, exist_ok=True)

app = FastAPI(title="Contactos API", version="0.1.0")

CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
  CORSMiddleware,
  allow_origins=[o.strip() for o in CORS_ORIGINS if o.strip()],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")

app.include_router(grupos.router)
app.include_router(personas.router)


@app.get("/health", tags=["system"])
def health_check() -> dict:
  return {"status": "ok"}

