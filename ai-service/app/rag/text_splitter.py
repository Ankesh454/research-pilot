from langchain_core.documents import Document

from langchain_text_splitters import (
    RecursiveCharacterTextSplitter
)
from app.config import config

class TextSplitter:
    def __init__(
        self,
        chunk_size=config.CHUNK_SIZE,
        chunk_overlap=config.CHUNK_OVERLAP
    ):
        self.chunk_size = chunk_size

        self.chunk_overlap = chunk_overlap

        self.text_splitter = (
            RecursiveCharacterTextSplitter(
                chunk_size=self.chunk_size,
                chunk_overlap=self.chunk_overlap,
                length_function=len,
                add_start_index=True,
                separators=[
                    "\n\n",
                    "\n",
                    " ",
                    ""
                ]
            )
        )

    def split_documents(
        self,
        documents: list[Document]
    ) -> list[Document]:

        if not documents:
            return []

        chunks = self.text_splitter.split_documents(
            documents
        )

        chunks = [
            chunk for chunk in chunks
            if chunk.page_content.strip()
        ]

        for index, chunk in enumerate(chunks):

            chunk.metadata["chunk_index"] = index

            chunk.metadata["content_length"] = len(
                chunk.page_content
            )

        print(f"Original documents: {len(documents)}")

        print(f"Total chunks: {len(chunks)}")

        return chunks
