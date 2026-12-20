
import logging
import uuid
import re
from pathlib import Path

from fastapi import (
    APIRouter,
    UploadFile,
    File,
    Depends,
    HTTPException,
    Request
)

from app.config import config

from app.dependencies import get_rag_pipeline

from app.rag.pipeline import RAGPipeline

from app.schemas.document_schema import (
    DocumentUploadResponse,
    DocumentStatsResponse
)
from fastapi import Form

logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)


@router.post(
    "/upload",
    response_model=DocumentUploadResponse,
    status_code=201
)
def upload_document(
    request: Request,
    file: UploadFile = File(...),
    pipeline: RAGPipeline = Depends(
        get_rag_pipeline
    ),
    user_id: str = Form(...),
    document_id: str = Form(...)
):

    file_path = None

    try:
        original_name = Path(
            file.filename or ""
        ).name

        if not re.fullmatch(r"[0-9a-fA-F]{24}", user_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid user ID"
            )

        if not re.fullmatch(r"[0-9a-fA-F]{24}", document_id):
            raise HTTPException(
                status_code=400,
                detail="Invalid document ID"
            )
        
        if not original_name.lower().endswith(".pdf"):

            raise HTTPException(
                status_code=400,
                detail="Only PDF files are allowed"
            )

        content = file.file.read(
            config.MAX_FILE_SIZE + 1
        )

        if len(content) > config.MAX_FILE_SIZE:

            raise HTTPException(
                status_code=413,
                detail="Maximum PDF size is 20 MB"
            )

        if not content.startswith(b"%PDF-"):

            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file"
            )

        document_id = str(uuid.uuid4())

        safe_filename = (
            f"{document_id}.pdf"
        )

        config.PDF_DIR.mkdir(
            parents=True,
            exist_ok=True
        )

        file_path = (
            config.PDF_DIR / safe_filename
        )

        file_path.write_bytes(content)

        with request.app.state.rag_lock:

            result = pipeline.index_documents(
                file_path=file_path,
                original_filename=original_name,
                document_id=document_id,
                user_id=user_id
            )

        if result["status"] != "success":

            file_path.unlink(missing_ok=True)

            raise HTTPException(
                status_code=422,
                detail="No readable text found in PDF"
            )

        return {
            "status": "success",
            "file_name": original_name,
            "document_id": document_id,
            "pages": result["pages"],
            "chunks_processed": (
                result["chunks_processed"]
            ),
            "total_stored_chunks": (
                result["total_stored_chunks"]
            )
        }

    except HTTPException:

        raise

    except Exception as error:

        logger.error(
            "Document indexing failed: %s",
            type(error).__name__
        )

        raise HTTPException(
            status_code=500,
            detail="Document processing failed"
        ) from error

    finally:

        file.file.close()


@router.get(
    "/stats",
    response_model=DocumentStatsResponse
)
def get_document_stats(
    request: Request,
    pipeline: RAGPipeline = Depends(
        get_rag_pipeline
    )
):

    with request.app.state.rag_lock:

        return {
            "collection_name": (
                pipeline.vector_store.collection_name
            ),
            "total_chunks": (
                pipeline.vector_store.count()
            ),
            "embedding_model": (
                config.EMBEDDING_MODEL
            ),
            "embedding_dimension": (
                pipeline.embedding_manager.dimension
            )
        }
