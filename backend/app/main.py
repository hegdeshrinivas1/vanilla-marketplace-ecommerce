"""FastAPI application entrypoint with CORS, router registration, and DB seeding."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.routers import admin, auth, cart, chat, engagement, orders, products, recipes, store
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize database schema and idempotent seed data on startup."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.app_title,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(store.router)
app.include_router(auth.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(engagement.router)
app.include_router(recipes.router)
app.include_router(chat.router)
app.include_router(admin.router)


@app.get("/api/health")
def health_check() -> dict[str, str]:
    """Simple liveness endpoint."""
    return {"status": "ok", "service": settings.app_title}
