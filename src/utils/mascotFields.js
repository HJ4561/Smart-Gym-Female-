// CSS selector that matches every control the visitor can type into or choose a value from.
const FIELD_SELECTOR = [
  'input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]):not([type="submit"])',
  ':not([type="button"]):not([type="reset"]):not([type="range"]):not([type="file"]):not([type="color"])',
].join('') + ', textarea, select';

// Maps the type of an input to the field of the contact schema that validates it.
const SCHEMA_FIELD_BY_TYPE = {
  email: 'email',
  tel: 'phone',
};

// Tell whether a node is a form control that the mascot should react to.
export function isMascotField(node) {
  // Only elements can match a selector; text nodes and the window cannot.
  return node instanceof Element && node.matches(FIELD_SELECTOR);
}

// Return the name of the contact schema field that validates this control, or an empty string when none applies.
export function getSchemaField(node) {
  // Look the input type up in the mapping.
  return SCHEMA_FIELD_BY_TYPE[node.type] ?? '';
}

// Check a value with the same rules as the real contact form by loading its schema only when it is first needed.
export async function checkFieldValue(schemaField, value) {
  // Load the schema lazily so the validation library is not part of the first page download.
  const { contactSchema } = await import('../schemas/contact.schema');
  // Validate the single field and report whether it passed.
  return contactSchema.shape[schemaField].safeParse(value).success;
}

// Extract a short first name from a full name typed by the visitor, or an empty string when there is none.
export function getFirstName(fullName) {
  // Take the first word of the trimmed value.
  const [first = ''] = fullName.trim().split(/\s+/);
  // Keep the name short so it always fits inside the speech bubble.
  return first.slice(0, 18);
}
