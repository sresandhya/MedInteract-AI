from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database.connection import engine, Base
from database.seed import seed_database
from routers.hcps import router as hcps_router, products_router
from routers.interactions import router as interactions_router
from routers.chat import router as chat_router
from config import get_settings
from dotenv import load_dotenv
import os

load_dotenv()
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables and seed
    Base.metadata.create_all(bind=engine)
    seed_database()
    yield
    # Shutdown


app = FastAPI(
    title="AI-First CRM - HCP Module",
    description="Healthcare Professional interaction management powered by LangGraph & Groq",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(hcps_router)
app.include_router(products_router)
app.include_router(interactions_router)
app.include_router(chat_router)


@app.get("/")
def root():
    return {"message": "AI-First CRM HCP Module API", "status": "running"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}