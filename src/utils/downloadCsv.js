// Wrap one CSV cell in quotes when it contains a comma, a quote or a line break, so the file opens correctly in spreadsheets.
function escapeCell(value) {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// Build CSV text from a header row and a list of rows.
export function buildCsv(header, rows) {
  return [header, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');
}

// Start a browser download of a text file with the given name and content.
export function downloadTextFile(fileName, content, mimeType = 'text/csv;charset=utf-8') {
  // Create a temporary address for the file content.
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  // Click a hidden link that points to the file, then clean up.
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
