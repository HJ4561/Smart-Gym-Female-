// Import zod for declarative form validation.
import { z } from 'zod';
// Import the gym calendar day, which is the upper limit of the date of birth.
import { getGymDateText } from '../utils/formatSessionTime';
// Import the helper that adds the character check of a shared field rule to a schema.
import { refineAllowedCharacters } from './ruleRefinement';
// Import the sentences shown for every broken rule.
import { profileText } from '../data/member/profile';

// Shortest and longest length of a first or last name, counted after trimming.
export const PROFILE_NAME_MIN = 1;
export const PROFILE_NAME_MAX = 150;
// Shortest and longest length of a phone number, counted after trimming.
export const PROFILE_PHONE_MIN = 7;
export const PROFILE_PHONE_MAX = 20;
// Characters a phone number may contain: digits, spaces, plus signs, dashes and brackets.
export const PROFILE_PHONE_PATTERN = /^[0-9\s+\-()]+$/;
// Earliest calendar date accepted as a date of birth.
export const PROFILE_BIRTH_DATE_MIN = '1900-01-01';

// Read the sentences of the form once, so every rule below uses the same wording.
const { messages } = profileText.edit;

// Build the rule of a name field: it must be filled in, may not be longer than the limit and may only hold the characters of a name.
function nameField(requiredMessage, tooLongMessage) {
  return refineAllowedCharacters(z.string().trim().min(PROFILE_NAME_MIN, requiredMessage).max(PROFILE_NAME_MAX, tooLongMessage), { kind: 'personName' });
}

// Tell whether a YYYY-MM-DD text is a real calendar date, so values such as 2020-02-31 are refused.
function isRealCalendarDate(text) {
  // Split the text into its year, month and day numbers.
  const [year, month, day] = text.split('-').map(Number);
  // Build the date at UTC midnight so the check never depends on the time zone of the device.
  const date = new Date(Date.UTC(year, month - 1, day));
  // A real date survives the round trip unchanged; an impossible one rolls over into the next month.
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

// Validation rules of the profile edit form; the backend repeats them and its sentences are authoritative.
export const profileEditSchema = z.object({
  // The first name is required and limited in length.
  firstName: nameField(messages.firstNameRequired, messages.firstNameTooLong(PROFILE_NAME_MAX)),
  // The last name is required and limited in length.
  lastName: nameField(messages.lastNameRequired, messages.lastNameTooLong(PROFILE_NAME_MAX)),
  // The phone number is optional; when it is filled in it needs the allowed length and characters.
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || (value.length >= PROFILE_PHONE_MIN && value.length <= PROFILE_PHONE_MAX && PROFILE_PHONE_PATTERN.test(value)),
      messages.phoneInvalid(PROFILE_PHONE_MIN, PROFILE_PHONE_MAX),
    ),
  // The date of birth is optional; when it is filled in it must be a real date between the lower limit and today on the gym clock.
  dateOfBirth: z
    .string()
    .trim()
    .superRefine((value, context) => {
      // An empty value means that no date of birth is given.
      if (value === '') return;
      // Refuse anything that is not written as a real calendar date.
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !isRealCalendarDate(value)) {
        context.addIssue({ code: 'custom', message: messages.dateInvalid });
        return;
      }
      // Refuse a date that lies before the lower limit; text comparison is safe for YYYY-MM-DD.
      if (value < PROFILE_BIRTH_DATE_MIN) {
        context.addIssue({ code: 'custom', message: messages.dateTooEarly });
        return;
      }
      // Refuse a date that lies after today on the clock of the gym.
      if (value > getGymDateText()) {
        context.addIssue({ code: 'custom', message: messages.dateInFuture });
      }
    }),
});
