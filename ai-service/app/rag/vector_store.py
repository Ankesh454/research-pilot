import hashlib
import chromadb
from app.config import config

class VectorStoreManager:

    def __init__(
        self,
        persist_directory=config.VECTOR_STORE_DIR,
        collection_name=config.COLLECTION_NAME
    ):

        self.persist_directory = persist_directory
        self.collection_name = collection_name

        self.client = None
        self.collection = None

        self._initialize_store()


    def _initialize_store(self):

        self.persist_directory.mkdir(
            parents=True,
            exist_ok=True
        )

        self.client = chromadb.PersistentClient(
            path=str(self.persist_directory)
        )

        self.collection = (
            self.client.get_or_create_collection(
                name=self.collection_name,
                configuration={
                    "hnsw": {
                        "space": "cosine"
                    }
                },
                metadata={
                    "embedding_model": config.EMBEDDING_MODEL
                }
            )
        )

        print("Vector store initialized:", self.collection_name)
        print("Existing chunks:", self.collection.count())


    def _generate_id(self, document):

        metadata = document.metadata

        # Updated: Include user and document ownership
        content = (
            f"{metadata.get('user_id', '')}|"
            f"{metadata.get('document_id', '')}|"
            f"{metadata.get('page_number', 0)}|"
            f"{metadata.get('start_index', 0)}|"
            f"{document.page_content}"
        )

        return hashlib.sha256(
            content.encode("utf-8")
        ).hexdigest()


    def add_documents(self, documents, embeddings):

        if len(documents) != len(embeddings):

            raise ValueError(
                "Documents and embeddings count mismatch"
            )

        if not documents:
            return 0

        ids = []
        metadatas = []
        documents_content = []
        embeddings_list = []

        for document, embedding in zip(
            documents,
            embeddings
        ):

            doc_id = self._generate_id(document)

            metadata = {
                key: value
                for key, value in document.metadata.items()
                if isinstance(
                    value,
                    (str, int, float, bool)
                )
            }

            ids.append(doc_id)

            metadatas.append(metadata)

            documents_content.append(
                document.page_content
            )

            embeddings_list.append(
                embedding.tolist()
            )

        batch_size = min(
            100,
            self.client.get_max_batch_size()
        )

        for start in range(0, len(ids), batch_size):

            end = start + batch_size

            self.collection.upsert(
                ids=ids[start:end],
                metadatas=metadatas[start:end],
                documents=documents_content[start:end],
                embeddings=embeddings_list[start:end]
            )

        print("Chunks processed:", len(ids))

        print(
            "Total stored chunks:",
            self.collection.count()
        )

        return len(ids)

    def get_document_chunks(
        self,
        user_id: str,
        document_ids: list[str]
    ):
        # Never retrieve without ownership filters
        if not user_id or not document_ids:
            return []

        results = self.collection.get(
            where={
                "$and": [
                    {"user_id": user_id},
                    {
                        "document_id": {
                            "$in": document_ids
                        }
                    }
                ]
            },
            include=["documents", "metadatas"]
        )

        chunks = []

        for chunk_id, content, metadata in zip(
            results["ids"],
            results["documents"],
            results["metadatas"]
        ):
            if not content or not content.strip():
                continue

            chunks.append({
                "chunk_id": chunk_id,
                "content": content,
                "metadata": metadata
            })

        return chunks

    def get_chunk_embeddings(
        self,
        chunk_ids: list[str],
        user_id: str,
        document_ids: list[str]
    ):
        if not chunk_ids or not user_id or not document_ids:
            return {}

        results = self.collection.get(
            ids=chunk_ids,
            where={
                "$and": [
                    {"user_id": user_id},
                    {
                        "document_id": {
                            "$in": document_ids
                        }
                    }
                ]
            },
            include=["embeddings"]
        )

        embeddings = results["embeddings"]

        if embeddings is None:
            return {}

        return {
            chunk_id: embedding
            for chunk_id, embedding in zip(
                results["ids"],
                embeddings
            )
        }

    def count(self):
        return self.collection.count()

    def delete_document(
        self,
        user_id: str,
        document_id: str
    ):

        if not user_id or not document_id:
            raise ValueError(
                "User ID and document ID are required"
            )

        where_filter = {
            "$and": [
                {"user_id": user_id},
                {"document_id": document_id}
            ]
        }

        self.collection.delete(
            where=where_filter
        )

        return {
            "status": "success",
            "document_id": document_id
        }
