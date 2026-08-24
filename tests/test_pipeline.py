import sys
import unittest
from pathlib import Path

# Add project root to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

# Ensure UTF-8 output on Windows terminal
if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

from src.pdf_parser import extract_text_from_pdf, PDFParseError
from src.config import TESTS_DIR, JOBS_CSV_PATH, MODEL_PATH
from analyze import analyze_resume


class TestResumePipeline(unittest.TestCase):

    def test_ml_resume_matching(self):
        ml_pdf = TESTS_DIR / "sample_ml_resume.pdf"
        self.assertTrue(ml_pdf.exists())
        success = analyze_resume(str(ml_pdf))
        self.assertTrue(success)

    def test_java_resume_matching(self):
        java_pdf = TESTS_DIR / "sample_java_resume.pdf"
        self.assertTrue(java_pdf.exists())
        success = analyze_resume(str(java_pdf))
        self.assertTrue(success)

    def test_frontend_resume_matching(self):
        frontend_pdf = TESTS_DIR / "sample_frontend_resume.pdf"
        self.assertTrue(frontend_pdf.exists())
        success = analyze_resume(str(frontend_pdf))
        self.assertTrue(success)

    def test_devops_resume_matching(self):
        devops_pdf = TESTS_DIR / "sample_devops_resume.pdf"
        self.assertTrue(devops_pdf.exists())
        success = analyze_resume(str(devops_pdf))
        self.assertTrue(success)

    def test_minimal_resume_matching(self):
        minimal_pdf = TESTS_DIR / "sample_minimal_resume.pdf"
        self.assertTrue(minimal_pdf.exists())
        success = analyze_resume(str(minimal_pdf))
        self.assertTrue(success)

    def test_invalid_extension_rejection(self):
        docx_file = TESTS_DIR / "sample_invalid.docx"
        self.assertTrue(docx_file.exists())
        with self.assertRaises(PDFParseError) as ctx:
            extract_text_from_pdf(docx_file)
        self.assertIn("Only PDF resume files are supported", str(ctx.exception))

    def test_scanned_pdf_rejection(self):
        scanned_pdf = TESTS_DIR / "sample_scanned_resume.pdf"
        self.assertTrue(scanned_pdf.exists())
        with self.assertRaises(PDFParseError) as ctx:
            extract_text_from_pdf(scanned_pdf)
        self.assertIn("No readable text was found in this PDF", str(ctx.exception))

    def test_missing_file_rejection(self):
        missing_pdf = TESTS_DIR / "non_existent_file.pdf"
        with self.assertRaises(PDFParseError) as ctx:
            extract_text_from_pdf(missing_pdf)
        self.assertIn("Resume file not found", str(ctx.exception))

if __name__ == "__main__":
    unittest.main()
