// Import the error class that the HTTP client throws for every failed request.
import { ApiError } from '../api/httpClient';
import { t as tr } from '../i18n/translate';

// Take the first message of a backend field error, which is an array of messages or a single text.
const firstMessage = (value) => (Array.isArray(value) ? String(value[0] ?? '') : String(value ?? ''));

// Split a failed request into the sentence for the panel and the messages of single fields.
// A failure that is not an ApiError gives a generic sentence and no field messages.
export function describeApiError(error) {
  if (!(error instanceof ApiError)) return { error: tr('The request could not be completed.'), fieldErrors: {} };
  // Reduce every field entry to its first text so a form can print it under the field.
  const fieldErrors = Object.fromEntries(Object.entries(error.fieldErrors ?? {}).map(([field, messages]) => [field, firstMessage(messages)]));
  // Fields that no form shows (for example non_field_errors) still have to be readable, so they join the sentence.
  const leftovers = ['non_field_errors', 'detail'].map((field) => fieldErrors[field]).filter(Boolean);
  return { error: error.detail || leftovers.join(' ') || (Object.keys(fieldErrors).length ? '' : error.message), fieldErrors };
}
