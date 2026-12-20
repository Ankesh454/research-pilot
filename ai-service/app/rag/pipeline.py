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


    def ask(
        self,
        query: str,
        user_id: str,
        document_ids: list[str],
        top_k=config.TOP_K
    ):

        retrieved_docs = self.retriever.retrieve(
            query=query,
            user_id=user_id,
            document_ids=document_ids,
            top_k=top_k
        )

        if not retrieved_docs:

            return {
                "question": query,
                "answer": (
                    "I could not find relevant "
                    "information in the indexed "
                    "research papers."
                ),
                "sources": [],
                "retrieved_chunks": 0
            }

        user_prompt = build_prompt(
            query,
            retrieved_docs
        )

        if self.llm_manager is None:

            self.llm_manager = LLMManager()

        answer = self.llm_manager.generate(
            system_prompt=SYSTEM_PROMPT,
            user_prompt=user_prompt
        )

        sources = []

        for index, doc in enumerate(
            retrieved_docs,
            start=1
        ):

            metadata = doc["metadata"]

            sources.append({
                "citation_id": f"S{index}",
                "document_id": metadata.get("document_id"),
                "file_name": metadata.get(
                    "file_name"
                ),
                "page_number": metadata.get(
                    "page_number"
                ),
                "similarity_score": round(
                    doc["similarity_score"],
                    4
                ),
                "content": doc["document"]
            })

        return {
            "question": query,
            "answer": answer,
            "sources": sources,
            "retrieved_chunks": len(retrieved_docs)
        }
