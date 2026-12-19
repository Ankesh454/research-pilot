
from app.rag.pipeline import RAGPipeline


def main():

    pipeline = RAGPipeline()

    result = pipeline.index_documents()

    print("\nIndexing result:")

    print(result)


if __name__ == "__main__":
    main()
