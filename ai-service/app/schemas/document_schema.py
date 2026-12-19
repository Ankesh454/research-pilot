
from pydantic import BaseModel


class DocumentUploadResponse(BaseModel):

    status: str

    file_name: str

    document_id: str

    pages: int

    chunks_processed: int

    total_stored_chunks: int


class DocumentStatsResponse(BaseModel):

    collection_name: str

    total_chunks: int

    embedding_model: str

    embedding_dimension: int
