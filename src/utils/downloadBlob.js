// Start a browser download of a file that is already held as a blob.
export function downloadBlob(fileName, blob) {
  // Create a temporary address for the file content.
  const url = URL.createObjectURL(blob);
  // Click a hidden link that points to the file, then clean up.
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
