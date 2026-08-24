/**
 * Strict PDF File Validator.
 * Validates: file extension, MIME type, file size, PDF magic header.
 * Rejects: .doc, .docx, .txt, .jpg, .jpeg, .png, .ppt, .xlsx, etc.
 */

export const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const ALLOWED_EXTENSIONS = ['.pdf'];
const ALLOWED_MIME_TYPES = ['application/pdf'];

// PDF magic bytes: %PDF
const PDF_MAGIC_HEADER = [0x25, 0x50, 0x44, 0x46]; // %PDF

/**
 * Validates a file as a valid PDF.
 *
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export function validatePdfFile(file) {
  if (!file) {
    return { valid: false, error: 'No file provided.' };
  }

  // 1. Check file extension
  const fileName = file.name || '';
  const ext = fileName.toLowerCase().slice(fileName.lastIndexOf('.'));
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `PDF resumes only. Received: "${ext || 'unknown extension'}". Please upload a .pdf file.`
    };
  }

  // 2. Check MIME type (don't trust extension alone)
  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type: "${file.type}". PDF resumes only.`
    };
  }

  // 3. Check file size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File too large: ${(file.size / (1024 * 1024)).toFixed(1)} MB. Maximum size is ${MAX_FILE_SIZE_MB} MB.`
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'File is empty. Please upload a valid PDF resume.' };
  }

  return { valid: true };
}

/**
 * Deep validation: reads the first bytes of the file to confirm PDF magic header.
 * Returns a Promise (async) since it reads the file.
 *
 * @param {File} file
 * @returns {Promise<{ valid: boolean, error?: string }>}
 */
export async function validatePdfFileDeep(file) {
  // First run the synchronous checks
  const basic = validatePdfFile(file);
  if (!basic.valid) return basic;

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = new Uint8Array(e.target.result);
      const matchesMagic = PDF_MAGIC_HEADER.every((byte, i) => buffer[i] === byte);
      if (!matchesMagic) {
        resolve({
          valid: false,
          error: 'File does not appear to be a valid PDF. Please upload a real PDF resume.'
        });
      } else {
        resolve({ valid: true });
      }
    };
    reader.onerror = () => resolve({ valid: false, error: 'Could not read file contents.' });
    // Read only the first 8 bytes for magic header check
    reader.readAsArrayBuffer(file.slice(0, 8));
  });
}
