// Import the HTTP helper that sends JSON bodies to the backend.
import { apiPostJson } from './httpClient';
// Import the converter that maps the form values to the body the backend expects.
import { buildContactPayload } from '../utils/buildContactPayload';

// Submit the free-trial booking form; this is the single function that talks to the backend for this form.
export function submitContactForm(values, { signal } = {}) {
  // Send the converted values to the public contact endpoint and return the answer of the backend.
  return apiPostJson('/public/contact/', buildContactPayload(values), { signal });
}
