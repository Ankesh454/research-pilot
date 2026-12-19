from fastapi import APIRouter
from app.config import config


router = APIRouter(
    prefix="/api",
    tags=["Health"]
)


@router.get("/health")
def health_check():

    return {
        "status": "healthy",
        "service": config.APP_NAME,
        "version": config.APP_VERSION
    }