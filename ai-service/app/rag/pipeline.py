import logging
import re

from app.rag.document_loader import DocumentLoader
from app.rag.text_splitter import TextSplitter
from app.rag.embedding_manager import EmbeddingManager
from app.rag.vector_store import VectorStoreManager
from app.rag.retriever import RAGRetriever
from app.rag.llm import LLMManager

from app.rag.prompts import (
    SYSTEM_PROMPT,
    build_prompt
)

from app.config import config

logger = logging.getLogger(__name__)

_HINGLISH_MARKERS = re.compile(
    r"\b(kaise|kya|hai|hain|hota|hoti|kaam|karta|karti|karo|batao|bataiye|samjhao|samjhaiye|mein|aur|kyun|hinglish|roman hindi)\b",
    re.IGNORECASE
)


def _insufficient_context_message(query: str) -> str:
    """Return an insufficient-context message matching the user's question language."""
    if re.search(r"[\u0900-\u097F]", query):
        return (
            "चयनित शोध पत्रों से प्राप्त संदर्भ इस प्रश्न का उत्तर देने के लिए पर्याप्त नहीं है।"
        )
    if _HINGLISH_MARKERS.search(query):
        return (
            "Selected research papers ke retrieved context mein is sawaal ka jawab "
            "dene ke liye sufficient information nahi mili."
        )
    return (
        "I could not find sufficient relevant information in the selected "
        "indexed research papers to answer this question."
    )


class RAGPipeline:

    def __init__(self):

        self.loader = DocumentLoader()

        self.splitter = TextSplitter()

        self.embedding_manager = EmbeddingManager()

        self.vector_store = VectorStoreManager()

        self.retriever = RAGRetriever(
            self.embedding_manager,
            self.vector_store
        )

        self.llm_manager = None


    def index_documents(self, file_path=None, original_filename=None, document_id=None, user_id=None):

        if file_path:

            documents = self.loader.load_pdf(
                file_path
            )

        else:

            documents = (
                self.loader.load_all_pdfs()
            )

        if not documents:

            return {
                "status": "empty",
                "message": "No documents found"
            }

        for document in documents:

            if original_filename is not None:
                document.metadata["file_name"] = original_filename

            if document_id is not None:
                document.metadata["document_id"] = document_id

            if user_id is not None:
                document.metadata["user_id"] = user_id

        chunks = self.splitter.split_documents(
            documents
        )

        if not chunks:

            return {
                "status": "empty",
                "message": "No text extracted"
            }

        texts = [
            chunk.page_content
            for chunk in chunks
        ]

        embeddings = (
            self.embedding_manager
            .generate_embeddings(texts)
        )

        self.vector_store.add_documents(
            chunks,
            embeddings
        )

        return {
            "status": "success",
            "pages": len(documents),
            "chunks_processed": len(chunks),
            "total_stored_chunks": (
                self.vector_store.count()
            )
        }


    def retrieve_context(
        self,
        query: str,
        user_id: str,
        document_ids: list[str],
        top_k=config.TOP_K
    ):
        return self.retriever.retrieve(
            query=query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k
        )

    def generate_from_context(
        self,
        query: str,
        retrieved_docs: list[dict],
        request_id: str = "unknown"
    ):
        if not retrieved_docs:
            return {
                "question": query,
                "answer": _insufficient_context_message(query),
                "sources": [],
                "retrieved_chunks": 0
            }, {"llm_ms": 0.0, "model": None, "finish_reason": None, "input_tokens": 0, "output_tokens": 0, "reasoning_tokens": 0, "retries": 0}

        user_prompt = build_prompt(query, retrieved_docs)
        logger.info(
            "Prompt built (req=%s, chunks=%d, prompt_chars=%d)",
            request_id,
            len(retrieved_docs),
            len(SYSTEM_PROMPT) + len(user_prompt)
        )

        if self.llm_manager is None:
            self.llm_manager = LLMManager()

        llm_result = self.llm_manager.generate(
            system_prompt=SYSTEM_PROMPT,
            user_prompt=user_prompt,
            request_id=request_id
        )

        sources = []
        for index, doc in enumerate(retrieved_docs, start=1):
            metadata = doc["metadata"]
            sources.append({
                "citation_id": f"S{index}",
                "document_id": metadata.get("document_id"),
                "file_name": metadata.get("file_name"),
                "page_number": metadata.get("page_number"),
                "similarity_score": round(doc["similarity_score"], 4),
                "content": doc["document"]
            })

        return (
            {
                "question": query,
                "answer": llm_result["text"],
                "sources": sources,
                "retrieved_chunks": len(retrieved_docs)
            },
            {
                "llm_ms": llm_result["llm_ms"],
                "model": llm_result["model"],
                "finish_reason": llm_result["finish_reason"],
                "input_tokens": llm_result.get("input_tokens"),
                "output_tokens": llm_result.get("output_tokens"),
                "reasoning_tokens": llm_result.get("reasoning_tokens"),
                "retries": llm_result.get("retries", 0)
            }
        )

    def ask(
        self,
        query: str,
        user_id: str,
        document_ids: list[str],
        top_k=config.TOP_K,
        request_id: str = "unknown"
    ):
        retrieved_docs = self.retrieve_context(
            query=query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k
        )
        result, _ = self.generate_from_context(
            query=query,
            retrieved_docs=retrieved_docs,
            request_id=request_id
        )
        return result
