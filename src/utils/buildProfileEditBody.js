// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Compare the values of the form with the stored user and return only the fields that changed, under the names the backend uses.
// An emptied phone is sent as an empty text; an emptied date of birth is not sent at all, because the backend cannot be told to clear it.
export function getProfileChanges(values, user) {
  // Work with empty objects when an input is missing, so no field read can throw.
  const source = values && typeof values === 'object' ? values : {};
  const stored = user && typeof user === 'object' ? user : {};
  // Collect the changed fields here.
  const changes = {};

  // The names are compared after trimming, so extra spaces alone never count as a change.
  const firstName = toText(source.firstName);
  if (firstName !== toText(stored.first_name)) changes.first_name = firstName;
  const lastName = toText(source.lastName);
  if (lastName !== toText(stored.last_name)) changes.last_name = lastName;

  // The phone number is sent as trimmed text, and an emptied one is sent as an empty text.
  const phone = toText(source.phone);
  if (phone !== toText(stored.phone)) changes.phone = phone;

  // The date of birth is sent only when it is filled in and differs from the stored date.
  const dateOfBirth = toText(source.dateOfBirth);
  if (dateOfBirth !== '' && dateOfBirth !== toText(stored.date_of_birth)) changes.date_of_birth = dateOfBirth;

  return changes;
}

// Build the body of the profile update: a plain object for text changes, or multipart form data when a photo is attached.
export function buildProfileEditBody(changes, file) {
  // Work with an empty object when there are no changes, so a photo alone can still be sent.
  const fields = changes && typeof changes === 'object' ? changes : {};
  // Without a photo the backend accepts plain JSON.
  if (!file) return { ...fields };
  // With a photo the request must be multipart, with the file in the field the backend reads it from.
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  form.append('avatar', file);
  return form;
}
