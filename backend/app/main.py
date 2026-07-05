from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .routers import auth, properties, favorites, bookings

app = FastAPI(title="Trọ Tốt API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(properties.router)
app.include_router(favorites.router)
app.include_router(bookings.router)


@app.get("/")
def root():
    return {"service": "Trọ Tốt API", "docs": "/docs", "health": "ok"}


@app.get("/api/health")
def health():
    return {"status": "ok"}
