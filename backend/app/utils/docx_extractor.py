import io
from docx import Document


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract clean plain text from DOCX paragraphs and tables."""
    doc = Document(io.BytesIO(file_bytes))
    lines: list[str] = []

    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()
        if text:
            lines.append(text)

    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                lines.append(" | ".join(cells))

    return "\n".join(lines).strip()
