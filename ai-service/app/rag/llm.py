from langchain_openrouter import ChatOpenRouter

from langchain_core.messages import (
    SystemMessage,
    HumanMessage
)

from app.config import config


class LLMManager:

    def __init__(self):

        if not config.OPENROUTER_API_KEY:

            raise ValueError(
                "OPENROUTER_API_KEY is missing"
            )

        self.llm = ChatOpenRouter(
            openrouter_api_key=(
                config.OPENROUTER_API_KEY
            ),
            model=config.LLM_MODEL,
            temperature=0.1,
            max_tokens=1024
        )

        print(
            "LLM initialized:",
            config.LLM_MODEL
        )


    def generate(
        self,
        system_prompt: str,
        user_prompt: str
    ):

        messages = [

            SystemMessage(
                content=system_prompt
            ),

            HumanMessage(
                content=user_prompt
            )
        ]

        response = self.llm.invoke(messages)

        return response.content
