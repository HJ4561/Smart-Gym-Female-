// Import the photo rules and messages.
import { adminSharedText } from '../data/admin/adminShared';

// Check a chosen photo and return the message of the first broken rule, or an empty text when the file is allowed.
export function validateImageFile(file) {
  const { allowedTypes, maxBytes, invalidType, tooLarge } = adminSharedText.photo;
  // Nothing chosen means nothing to check.
  if (!file) return '';
  if (!allowedTypes.includes(file.type)) return invalidType;
  if (file.size > maxBytes) return tooLarge;
  return '';
}

// Build the multipart body of a photo upload; the backend reads the file from the field "image".
export function buildImageForm(file) {
  const form = new FormData();
  form.append('image', file);
  return form;
}
