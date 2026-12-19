
from app.rag.pipeline import RAGPipeline
import traceback

def main():

    pipeline = RAGPipeline()

    print("\nResearchAI is ready")

    print("Type 'exit' to stop")

    while True:

        query = input("\nAsk a question: ").strip()

        if query.lower() in ["exit", "quit"]:
            break

        if not query:
            continue

        try:

            result = pipeline.ask(query)

            print("\nAnswer:")

            print(result["answer"])

            print("\nRetrieved sources:")

            for source in result["sources"]:

                print(
                    f"[{source['citation_id']}] "
                    f"{source['file_name']} | "
                    f"Page {source['page_number']} | "
                    f"Score: "
                    f"{source['similarity_score']}"
                )

        except Exception as error:
            print("\nError type:", type(error).__name__)

            print("Error:", str(error))

            print(
                "Status code:",
                getattr(error, "status_code", None)
            )

            print(
                "Error body:",
                getattr(error, "body", None)
            )

            traceback.print_exc()


if __name__ == "__main__":
    main()
