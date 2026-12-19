
import traceback

from app.rag.llm import LLMManager


def main():

    try:

        llm_manager = LLMManager()

        response = llm_manager.generate(
            system_prompt="You are a helpful assistant.",
            user_prompt="What is machine learning?"
        )

        print("\nLLM Response:")

        print(response)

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
