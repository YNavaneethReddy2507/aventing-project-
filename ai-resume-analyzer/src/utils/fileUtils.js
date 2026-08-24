export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Validates whether the selected file is a valid PDF within the size limit.
 * @param {File} file 
 * @returns {{ valid: boolean, error?: string }}
 */
export function validatePdfFile(file) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  // Check extension
  const fileName = file.name || '';
  const extension = fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 2).toLowerCase();
  
  if (extension !== 'pdf') {
    return {
      valid: false,
      error: `Invalid file format (.${extension || 'unknown'}). Please upload a PDF file only.`
    };
  }

  // Check MIME type if available
  if (file.type && file.type !== 'application/pdf') {
    return {
      valid: false,
      error: 'Invalid file type. Only PDF documents are allowed.'
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `This PDF is larger than ${MAX_FILE_SIZE_MB} MB (${formatFileSize(file.size)}). Please upload a smaller resume.`
    };
  }

  return { valid: true };
}

/**
 * Formats bytes into human-readable KB or MB string.
 * @param {number} bytes 
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (bytes === 0 || !bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
