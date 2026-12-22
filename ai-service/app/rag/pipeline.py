import logging
import re

from app.rag.document_loader import DocumentLoader
from app.rag.text_splitter import TextSplitter
from app.rag.embedding_manager import EmbeddingManager
from app.rag.vector_store import VectorStoreManager
from app.rag.retriever import RAGRetriever
from app.rag.llm import LLMManager
from app.rag.query_rewriter import QueryRewriter

from app.rag.bm25_retriever import BM25Retriever
from app.rag.hybrid_retriever import HybridRetriever
from app.rag.reranker import Reranker

import numpy as np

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

        self.vector_store = VectorStoreManager(
            collection_name=config.QDRANT_COLLECTION,
            vector_size=self.embedding_manager.dimension
        )

        self.retriever = RAGRetriever(
            self.embedding_manager,
            self.vector_store
        )

        # Sparse Retriever
        self.bm25_retriever = BM25Retriever(
            vector_store=self.vector_store
        )

        # Hybrid Retriever
        self.hybrid_retriever = HybridRetriever(
            dense_retriever=self.retriever,
            bm25_retriever=self.bm25_retriever,
            rrf_k=config.RRF_K
        )

        # Lazy initialization
        self.reranker = None

        self.llm_manager = None
        self.query_rewriter = None

    def get_llm_manager(self):
        if self.llm_manager is None:
            self.llm_manager = LLMManager()
        return self.llm_manager

    def resolve_retrieval_query(
        self,
        query: str,
        conversation_history: list[dict] | None = None,
        request_id: str = "unknown"
    ) -> tuple[str, bool]:
        if not conversation_history:
            return query, False
        if self.query_rewriter is None:
            self.query_rewriter = QueryRewriter(self.get_llm_manager())
        return self.query_rewriter.rewrite(
            query=query,
            history=conversation_history,
            request_id=request_id
        )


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
        top_k=config.TOP_K,
        mode: str | None = None
    ):

        selected_mode = mode or config.RETRIEVAL_MODE

        # Retrieve using configured strategy
        chunks = self.retrieve_chunks(
            question=query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k,
            mode=selected_mode
        )

        # Maintain existing response structure
        normalized_chunks = self.normalize_chunks(
            query=query,
            chunks=chunks,
            user_id=user_id,
            document_ids=document_ids
        )

        logger.info(
            "Retrieval completed: mode=%s, chunks=%d",
            selected_mode,
            len(normalized_chunks)
        )

        return normalized_chunks

    def get_reranker(self):
        if self.reranker is None:
            self.reranker = Reranker()

        return self.reranker

    def retrieve_chunks(
        self,
        question: str,
        user_id: str,
        document_ids: list[str],
        top_k: int = 5,
        mode: str | None = None
    ):

        mode = mode or config.RETRIEVAL_MODE

        if mode not in {"dense", "hybrid", "advanced"}:
            raise ValueError("Invalid retrieval mode")

        if top_k <= 0:
            return []

        # Basic RAG
        if mode == "dense":

            return self.retriever.retrieve(
                query=question,
                user_id=user_id,
                document_ids=document_ids,
                top_k=top_k
            )

        # Hybrid candidate retrieval
        candidate_k = max(
            config.HYBRID_TOP_K,
            top_k
        )

        chunks = self.hybrid_retriever.retrieve(
            query=question,
            user_id=user_id,
            document_ids=document_ids,
            top_k=candidate_k
        )

        if not chunks:
            return []

        # Hybrid RAG
        if mode == "hybrid":
            return chunks[:top_k]

        # Advanced RAG
        reranker = self.get_reranker()

        return reranker.rerank(
            query=question,
            chunks=chunks,
            top_k=top_k
        )

    def normalize_chunks(
        self,
        query: str,
        chunks: list[dict],
        user_id: str,
        document_ids: list[str]
    ):
        if not chunks:
            return []

        # Find BM25-only chunks
        missing_ids = [
            chunk["chunk_id"]
            for chunk in chunks
            if "similarity_score" not in chunk
        ]

        stored_embeddings = {}
        query_embedding = None

        # Calculate cosine similarity only when needed
        if missing_ids:

            stored_embeddings = (
                self.vector_store.get_chunk_embeddings(
                    chunk_ids=missing_ids,
                    user_id=user_id,
                    document_ids=document_ids
                )
            )

            query_embedding = (
                self.embedding_manager
                .generate_query_embedding(query)
            )

        normalized_chunks = []

        for chunk in chunks:

            chunk_id = chunk["chunk_id"]

            similarity = chunk.get("similarity_score")

            if similarity is None:

                embedding = stored_embeddings.get(
                    chunk_id
                )

                if embedding is None:
                    logger.warning(
                        "Missing authorized embedding for chunk %s",
                        chunk_id
                    )
                    continue

                similarity = float(
                    np.dot(query_embedding, embedding)
                )

            # Keep cosine similarity within valid range
            similarity = float(
                np.clip(similarity, -1.0, 1.0)
            )

            normalized_chunks.append({
                **chunk,

                # Maintain existing pipeline compatibility
                "id": chunk_id,
                "document": chunk["content"],
                "metadata": chunk.get("metadata") or {},
                "similarity_score": similarity,
                "distance": 1.0 - similarity,
                "rank": len(normalized_chunks) + 1
            })

        return normalized_chunks


    def generate_from_context(
        self,
        query: str,
        retrieved_docs: list[dict],
        request_id: str = "unknown",
        conversation_history: list[dict] | None = None,
        resolved_query: str | None = None
    ):
        if not retrieved_docs:
            return {
                "question": query,
                "answer": _insufficient_context_message(query),
                "sources": [],
                "retrieved_chunks": 0,
                "rewritten_query": resolved_query if resolved_query and resolved_query != query else None,
                "model": None,
                "finish_reason": None,
                "is_truncated": False
            }, {"llm_ms": 0.0, "model": None, "finish_reason": None, "input_tokens": 0, "output_tokens": 0, "reasoning_tokens": 0, "retries": 0}

        user_prompt = build_prompt(
            query,
            retrieved_docs,
            conversation_history=conversation_history,
            resolved_query=resolved_query
        )
        logger.info(
            "Prompt built (req=%s, chunks=%d, history=%d, prompt_chars=%d)",
            request_id,
            len(retrieved_docs),
            len(conversation_history or []),
            len(SYSTEM_PROMPT) + len(user_prompt)
        )

        llm_manager = self.get_llm_manager()

        llm_result = llm_manager.generate(
            system_prompt=SYSTEM_PROMPT,
            user_prompt=user_prompt,
            request_id=request_id
        )

        finish_reason = llm_result.get("finish_reason")
        is_truncated = finish_reason == "length"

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
                "retrieved_chunks": len(retrieved_docs),
                "rewritten_query": resolved_query if resolved_query and resolved_query != query else None,
                "model": llm_result["model"],
                "finish_reason": finish_reason,
                "is_truncated": is_truncated
            },
            {
                "llm_ms": llm_result["llm_ms"],
                "model": llm_result["model"],
                "finish_reason": finish_reason,
                "is_truncated": is_truncated,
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
        request_id: str = "unknown",
        conversation_history: list[dict] | None = None
    ):
        resolved_query, _ = self.resolve_retrieval_query(
            query=query,
            conversation_history=conversation_history,
            request_id=request_id
        )
        retrieved_docs = self.retrieve_context(
            query=resolved_query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k
        )
        result, _ = self.generate_from_context(
            query=query,
            retrieved_docs=retrieved_docs,
            request_id=request_id,
            conversation_history=conversation_history,
            resolved_query=resolved_query
        )
        return result
