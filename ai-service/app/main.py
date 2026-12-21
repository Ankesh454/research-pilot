import logging
from contextlib import asynccontextmanager
from threading import Lock

from fastapi import FastAPI
from fastapi import Depends

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s"
)

from app.dependencies import verify_internal_api_key
from app.config import config

from app.rag.pipeline import RAGPipeline

from app.routes import (
    health,
    chat,
    documents
)


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Starting ResearchAI AI Service...")

    app.state.rag_pipeline = RAGPipeline()

    app.state.rag_lock = Lock()

    print("RAG Pipeline initialized")

    yield

    print("Shutting down ResearchAI...")

    del app.state.rag_pipeline


app = FastAPI(
    title=config.APP_NAME,
    version=config.APP_VERSION,
    lifespan=lifespan
)


app.include_router(health.router)

app.include_router(
    documents.router,
    dependencies=[
        Depends(verify_internal_api_key)
    ]
)

app.include_router(
    chat.router,
    dependencies=[Depends(verify_internal_api_key)]
)

@app.get("/")
def root():

    return {
        "message": "Welcome to ResearchAI",
        "status": "running"
    }
