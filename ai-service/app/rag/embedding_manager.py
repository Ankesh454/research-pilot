from sentence_transformers import SentenceTransformer
from app.config import config

class EmbeddingManager:
    def __init__(self,model_name=config.EMBEDDING_MODEL):
        self.model_name = model_name

        print(f"Loading embedding model: {self.model_name}")

        self.model = SentenceTransformer(
            self.model_name
        )
        self.dimension = (
            self.model.get_sentence_embedding_dimension()
        )

        print(f"Embedding dimensions: {self.dimension}")

    def generate_embeddings(self,texts: list[str]):
        if not texts:
            raise ValueError("No texts provided")

        embeddings = self.model.encode(
            texts,
            batch_size=32,
            show_progress_bar=True,
            convert_to_numpy=True,
            normalize_embeddings=True
        )

        print(f"Embedding shape: {embeddings.shape}")

        return embeddings

    def generate_query_embedding(self, query: str):

        if not query.strip():
            raise ValueError("Query cannot be empty")

        embedding = self.model.encode(
            query,
            convert_to_numpy=True,
            normalize_embeddings=True
        )

        return embedding
