// Import the shared field rules.
import { describeBlocked, sanitizeInput } from '../utils/fieldRules';

// Add the character check of a shared field rule to a zod string schema, so a value that the field would have refused while typing is also refused when it arrives by another route.
// Length and emptiness stay with the other checks of the schema, which know the wording of their own messages.
export function refineAllowedCharacters(schema, rule) {
  return schema.superRefine((value, context) => {
    // Compare the trimmed value with its cleaned form; any difference means that a refused character was present.
    const trimmed = value.trim();
    if (trimmed === '' || sanitizeInput(trimmed, { ...rule, maxLength: undefined }) === trimmed) return;
    // Report the sentence of the rule that names the allowed characters.
    context.addIssue({ code: 'custom', message: describeBlocked(trimmed, { ...rule, maxLength: undefined }) });
  });
}
