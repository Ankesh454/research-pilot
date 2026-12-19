from pathlib import Path
from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFLoader
from app.config import config

class DocumentLoader:
    def __init__(self, folder_path=None):
        self.folder_path = Path(
            folder_path or config.PDF_DIR
        )

        self.folder_path.mkdir(
            parents=True,
            exist_ok=True
        )

    def load_pdf(self, file_path) -> list[Document]:
        file_path = Path(file_path)

        if not file_path.is_file():
            raise FileNotFoundError(
                f"PDF not found: {file_path}"
            )

        if file_path.suffix.lower() != ".pdf":
            raise ValueError("Only PDF files are supported")

        loader = PyPDFLoader(
            str(file_path),
            mode="page"
        )

        documents = loader.load()

        for doc in documents:

            doc.metadata["file_name"] = file_path.name

            doc.metadata["page_number"] = (
                doc.metadata.get("page", 0) + 1
            )

        print(f"Loaded PDF: {file_path.name}")
        print(f"Total pages: {len(documents)}")

        return documents

    def load_all_pdfs(self) -> list[Document]:

        all_documents = []

        pdf_files = sorted(
            file for file in self.folder_path.iterdir()
            if file.is_file()
            and file.suffix.lower() == ".pdf"
        )

        if not pdf_files:
            print("No PDF files found")
            return []

        for pdf_file in pdf_files:

            documents = self.load_pdf(pdf_file)

            all_documents.extend(documents)

        print(f"Total PDFs: {len(pdf_files)}")
        print(f"Total documents: {len(all_documents)}")

        return all_documents
