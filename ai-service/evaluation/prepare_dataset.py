from app.rag.vector_store import VectorStoreManager

vector_store = VectorStoreManager()

user_id = input("Enter user ID: ").strip()
document_id = input("Enter document ID: ").strip()

chunks = vector_store.get_document_chunks(
    user_id=user_id,
    document_ids=[document_id]
)

for chunk in chunks:

    print("=" * 60)

    print("Chunk ID:", chunk["chunk_id"])

    print(
        "Page:",
        chunk["metadata"].get("page_number")
    )

    print("Content:", chunk["content"])

print("\nTotal chunks:", len(chunks))