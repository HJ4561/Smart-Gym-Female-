// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Build the display fields of the session member from the user returned by the backend.
// The rules match the ones used when the session member is first built: full name or email, first name or the first word of the display name, and the photo address or null.
export function applyUserToMember(user) {
  // Work with an empty object when the answer is not an object.
  const source = user && typeof user === 'object' ? user : {};
  // The full name is the display name; the email is the fallback.
  const fullName = toText(source.full_name) || toText(source.email);
  // The first name is shown in greetings; the first word of the display name is the fallback.
  const firstName = toText(source.first_name) || fullName.split(/\s+/)[0];
  // The address of the profile photo; null makes the interface show initials.
  const photoUrl = toText(source.avatar) || null;
  return { fullName, firstName, photoUrl };
}
