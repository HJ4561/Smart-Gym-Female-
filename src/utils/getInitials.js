// Build up to two capital initials from a full name, used when a member has no profile photo.
export function getInitials(fullName = '') {
  // Split the name into words and ignore extra spaces.
  const words = fullName.trim().split(/\s+/).filter(Boolean);
  // Take the first letter of the first two words.
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}
