import io
import pdfplumber


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract clean plain text from PDF bytes using pdfplumber."""
    pages_text: list[str] = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            text = page.extract_text(x_tolerance=2, y_tolerance=3)
            if text:
                pages_text.append(text.strip())
    return "\n\n".join(pages_text).strip()
