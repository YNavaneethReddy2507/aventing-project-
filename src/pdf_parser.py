import os
from pathlib import Path
from typing import Tuple, Dict, Any
import pymupdf as fitz
from src.config import MIN_PDF_CHARACTERS

class PDFParseError(Exception):
    """Custom exception raised during PDF parsing failures."""
    pass

def validate_pdf_path(pdf_path: str | Path) -> Path:
    """
    Validate that the input path is a valid existing PDF file.
    
    Args:
        pdf_path: Path to the PDF file.
        
    Returns:
        Path object if valid.
        
    Raises:
        PDFParseError: If file extension is not .pdf, file doesn't exist, or path is invalid.
    """
    if not pdf_path:
        raise PDFParseError("No resume path provided.")

    path_obj = Path(pdf_path).resolve()

    if path_obj.suffix.lower() != ".pdf":
        raise PDFParseError(
            f"Invalid file format '{path_obj.suffix}'. Only PDF resume files are supported. "
            "Please provide a .pdf file."
        )

    if not path_obj.exists():
        raise PDFParseError(f"Resume file not found at path: '{pdf_path}'")

    if not path_obj.is_file():
        raise PDFParseError(f"Provided path is not a file: '{pdf_path}'")

    return path_obj

def extract_text_from_pdf(pdf_path: str | Path) -> Tuple[str, Dict[str, Any]]:
    """
    Extract readable text from a PDF file using PyMuPDF.
    
    Args:
        pdf_path: Path to the PDF resume file.
        
    Returns:
        Tuple containing:
          - Extracted raw text (str)
          - Metadata dictionary with page count, character count, and status info.
          
    Raises:
        PDFParseError: If PDF is invalid, corrupted, scanned/image-based, or unreadable.
    """
    path_obj = validate_pdf_path(pdf_path)

    try:
        doc = fitz.open(path_obj)
    except Exception as e:
        raise PDFParseError(f"Failed to open or parse PDF file. The file may be corrupted: {str(e)}")

    page_count = len(doc)
    if page_count == 0:
        doc.close()
        raise PDFParseError("The provided PDF file contains 0 pages.")

    extracted_pages = []
    total_raw_chars = 0

    for page_num in range(page_count):
        try:
            page = doc.load_page(page_num)
            text = page.get_text("text")
            if text:
                extracted_pages.append(text)
                total_raw_chars += len(text.strip())
        except Exception as e:
            # Continue reading remaining pages if single page has minor issue
            continue

    doc.close()

    full_text = "\n".join(extracted_pages).strip()

    # Check for empty or scanned/image-based PDF
    if not full_text or total_raw_chars < MIN_PDF_CHARACTERS:
        raise PDFParseError(
            "No readable text was found in this PDF.\n"
            "The file may be scanned or image-based.\n"
            "Please provide a text-based PDF resume."
        )

    metadata = {
        "file_name": path_obj.name,
        "file_path": str(path_obj),
        "page_count": page_count,
        "character_count": len(full_text),
        "word_count": len(full_text.split()),
        "status": "Success"
    }

    return full_text, metadata
