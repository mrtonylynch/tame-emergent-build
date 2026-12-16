import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

from fastapi import FastAPI  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402

try:
    from backend.clerk_auth import clerk_router
    from backend import billing, ideas
except ModuleNotFoundError:
    from clerk_auth import clerk_router
    import billing
    import ideas


@asynccontextmanager
async def lifespan(_app):
    await billing.on_startup()
    await ideas.on_startup()
    yield


app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(clerk_router)
app.include_router(billing.router)
app.include_router(ideas.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
