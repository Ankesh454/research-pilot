import logging
import uuid
import numpy as np

from qdrant_client import QdrantClient
from qdrant_client.http import models
from qdrant_client.http.exceptions import UnexpectedResponse

from app.config import config

logger = logging.getLogger(__name__)

UPSERT_BATCH_SIZE = 64
SCROLL_BATCH_SIZE = 128


class VectorStoreManager:
    """Qdrant Cloud vector store manager with strict per-user document isolation."""

    def __init__(
        self,
        collection_name: str = config.QDRANT_COLLECTION,
        vector_size: int | None = None,
        qdrant_url: str = config.QDRANT_URL,
        qdrant_api_key: str = config.QDRANT_API_KEY,
        timeout: int = config.QDRANT_TIMEOUT_SECONDS,
    ):
        self.collection_name = collection_name
        self.vector_size = vector_size
        self.qdrant_url = (qdrant_url or "").strip()
        self.qdrant_api_key = (qdrant_api_key or "").strip()
        self.timeout = timeout

        self.client: QdrantClient | None = None
        self._initialize_store()

    def _initialize_store(self):
        if not self.qdrant_url:
            raise RuntimeError("QDRANT_URL is missing from environment configuration")
        if not self.qdrant_api_key:
            raise RuntimeError("QDRANT_API_KEY is missing from environment configuration")

        self.client = QdrantClient(
            url=self.qdrant_url,
            api_key=self.qdrant_api_key,
            timeout=self.timeout,
        )

        exists = self.client.collection_exists(self.collection_name)

        if not exists:
            if not self.vector_size or self.vector_size <= 0:
                raise ValueError(
                    "vector_size must be provided when creating a new Qdrant collection"
                )
            self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=models.VectorParams(
                    size=self.vector_size,
                    distance=models.Distance.COSINE,
                ),
            )
            logger.info(
                "Created Qdrant collection '%s' (size=%d, distance=COSINE)",
                self.collection_name,
                self.vector_size,
            )
        else:
            info = self.client.get_collection(self.collection_name)
            vectors_cfg = info.config.params.vectors
            if isinstance(vectors_cfg, models.VectorParams):
                existing_size = vectors_cfg.size
                existing_distance = vectors_cfg.distance
                if self.vector_size and existing_size != self.vector_size:
                    raise ValueError(
                        f"Qdrant collection '{self.collection_name}' vector size "
                        f"({existing_size}) does not match embedding model dimension "
                        f"({self.vector_size})."
                    )
                if existing_distance != models.Distance.COSINE:
                    raise ValueError(
                        f"Qdrant collection '{self.collection_name}' distance metric "
                        f"({existing_distance}) must be COSINE."
                    )
                self.vector_size = existing_size

        self._ensure_payload_indexes()

        logger.info(
            "Qdrant vector store initialized: collection=%s, existing_points=%d",
            self.collection_name,
            self.count(),
        )

    def _ensure_payload_indexes(self):
        """Idempotently create keyword payload indexes for ownership filters."""
        for field_name in ("user_id", "document_id"):
            try:
                self.client.create_payload_index(
                    collection_name=self.collection_name,
                    field_name=field_name,
                    field_schema=models.PayloadSchemaType.KEYWORD,
                    wait=True,
                )
            except UnexpectedResponse as error:
                # Ignore already-exists responses without failing startup
                if "already exists" not in str(error).lower():
                    logger.warning(
                        "Could not ensure payload index for '%s': %s",
                        field_name,
                        type(error).__name__,
                    )

    @staticmethod
    def _build_ownership_filter(
        user_id: str,
        document_ids: list[str] | None = None,
    ) -> models.Filter:
        if not isinstance(user_id, str) or not user_id.strip():
            raise ValueError("user_id is required for Qdrant operations")

        must_conditions: list[models.Condition] = [
            models.FieldCondition(
                key="user_id",
                match=models.MatchValue(value=user_id.strip().lower()),
            )
        ]

        if document_ids is not None:
            normalized_ids = [
                doc_id.strip().lower()
                for doc_id in document_ids
                if isinstance(doc_id, str) and doc_id.strip()
            ]
            if not normalized_ids:
                raise ValueError("At least one valid document_id is required")
            if len(normalized_ids) == 1:
                must_conditions.append(
                    models.FieldCondition(
                        key="document_id",
                        match=models.MatchValue(value=normalized_ids[0]),
                    )
                )
            else:
                must_conditions.append(
                    models.FieldCondition(
                        key="document_id",
                        match=models.MatchAny(any=normalized_ids),
                    )
                )

        return models.Filter(must=must_conditions)

    def _generate_id(self, document) -> str:
        """Deterministic UUIDv5 from user_id, document_id, and chunk_index."""
        metadata = document.metadata or {}
        user_id = str(metadata.get("user_id", "")).strip().lower()
        document_id = str(metadata.get("document_id", "")).strip().lower()
        chunk_index = metadata.get("chunk_index", 0)
        key = f"researchpilot:{user_id}:{document_id}:{chunk_index}"
        return str(uuid.uuid5(uuid.NAMESPACE_URL, key))

    def add_documents(self, documents, embeddings) -> int:
        if len(documents) != len(embeddings):
            raise ValueError("Documents and embeddings count mismatch")

        if not documents:
            return 0

        points: list[models.PointStruct] = []

        for index, (document, embedding) in enumerate(zip(documents, embeddings)):
            raw_meta = document.metadata or {}
            payload = {
                key: value
                for key, value in raw_meta.items()
                if isinstance(value, (str, int, float, bool))
            }
            if "user_id" in payload:
                payload["user_id"] = str(payload["user_id"]).strip().lower()
            if "document_id" in payload:
                payload["document_id"] = str(payload["document_id"]).strip().lower()
            payload.setdefault("chunk_index", index)
            payload["content"] = document.page_content

            point_id = self._generate_id(document)
            vector = (
                embedding.tolist()
                if hasattr(embedding, "tolist")
                else list(embedding)
            )

            points.append(
                models.PointStruct(
                    id=point_id,
                    vector=vector,
                    payload=payload,
                )
            )

        for start in range(0, len(points), UPSERT_BATCH_SIZE):
            batch = points[start : start + UPSERT_BATCH_SIZE]
            self.client.upsert(
                collection_name=self.collection_name,
                points=batch,
                wait=True,
            )

        logger.info(
            "Upserted %d points into Qdrant collection '%s' (total=%d)",
            len(points),
            self.collection_name,
            self.count(),
        )
        return len(points)

    def search(
        self,
        query_embedding,
        user_id: str,
        document_ids: list[str],
        top_k: int = 8,
        score_threshold: float | None = None,
    ) -> list[dict]:
        """Dense cosine similarity search strictly scoped to user_id and document_ids."""
        if not user_id or not document_ids or top_k <= 0:
            return []

        ownership_filter = self._build_ownership_filter(
            user_id=user_id,
            document_ids=document_ids,
        )

        vector = (
            query_embedding.tolist()
            if hasattr(query_embedding, "tolist")
            else list(query_embedding)
        )

        response = self.client.query_points(
            collection_name=self.collection_name,
            query=vector,
            query_filter=ownership_filter,
            limit=top_k,
            score_threshold=score_threshold,
            with_payload=True,
            with_vectors=False,
        )

        retrieved_docs: list[dict] = []
        for point in response.points:
            payload = point.payload or {}
            content = payload.get("content", "")
            if not content:
                continue

            metadata = {
                key: value
                for key, value in payload.items()
                if key != "content"
            }
            # Qdrant COSINE returns similarity score directly (higher is better)
            similarity = float(point.score)
            point_id = str(point.id)

            retrieved_docs.append({
                "id": point_id,
                "chunk_id": point_id,
                "document": content,
                "content": content,
                "metadata": metadata,
                "distance": float(1.0 - similarity),
                "similarity_score": similarity,
                "rank": len(retrieved_docs) + 1,
            })

        return retrieved_docs

    def get_document_chunks(
        self,
        user_id: str,
        document_ids: list[str],
    ) -> list[dict]:
        """Fetch all authorized chunks for BM25 indexing via Qdrant scroll."""
        if not user_id or not document_ids:
            return []

        ownership_filter = self._build_ownership_filter(
            user_id=user_id,
            document_ids=document_ids,
        )

        chunks: list[dict] = []
        offset = None

        while True:
            points, next_offset = self.client.scroll(
                collection_name=self.collection_name,
                scroll_filter=ownership_filter,
                limit=SCROLL_BATCH_SIZE,
                offset=offset,
                with_payload=True,
                with_vectors=False,
            )

            for point in points:
                payload = point.payload or {}
                content = payload.get("content", "")
                if not content or not content.strip():
                    continue
                metadata = {
                    key: value
                    for key, value in payload.items()
                    if key != "content"
                }
                chunks.append({
                    "chunk_id": str(point.id),
                    "content": content,
                    "metadata": metadata,
                })

            if next_offset is None:
                break
            offset = next_offset

        return chunks

    def get_chunk_embeddings(
        self,
        chunk_ids: list[str],
        user_id: str,
        document_ids: list[str],
    ) -> dict:
        """Retrieve vectors for specific chunk IDs while enforcing ownership."""
        if not chunk_ids or not user_id or not document_ids:
            return {}

        target_user = user_id.strip().lower()
        allowed_docs = {
            doc_id.strip().lower()
            for doc_id in document_ids
            if isinstance(doc_id, str) and doc_id.strip()
        }

        points = self.client.retrieve(
            collection_name=self.collection_name,
            ids=chunk_ids,
            with_payload=True,
            with_vectors=True,
        )

        result = {}
        for point in points:
            payload = point.payload or {}
            if (
                str(payload.get("user_id", "")).lower() != target_user
                or str(payload.get("document_id", "")).lower() not in allowed_docs
            ):
                continue
            if point.vector is not None:
                result[str(point.id)] = np.asarray(point.vector, dtype=np.float32)

        return result

    def count(self) -> int:
        response = self.client.count(
            collection_name=self.collection_name,
            exact=True,
        )
        return int(response.count)

    def delete_document(
        self,
        user_id: str,
        document_id: str,
    ) -> dict:
        """Delete only points matching both user_id and document_id. Idempotent."""
        if not user_id or not document_id:
            raise ValueError("User ID and document ID are required")

        ownership_filter = self._build_ownership_filter(
            user_id=user_id,
            document_ids=[document_id],
        )

        self.client.delete(
            collection_name=self.collection_name,
            points_selector=models.FilterSelector(filter=ownership_filter),
            wait=True,
        )

        logger.info(
            "Deleted vectors from Qdrant (collection=%s, user=%s, document=%s)",
            self.collection_name,
            user_id.strip().lower(),
            document_id.strip().lower(),
        )

        return {
            "status": "success",
            "document_id": document_id.strip().lower(),
        }
