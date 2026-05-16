from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import science as science_router
from app.seed import ensure_mysql_database


@asynccontextmanager
async def lifespan(_app: FastAPI):
    ensure_mysql_database(echo=False)
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Cosmo Learn Science API", version="1.0.0", lifespan=lifespan)

origins = [o.strip() for o in settings.science_allowed_origins.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def root_health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(science_router.router, prefix="/api/science", tags=["science"])
