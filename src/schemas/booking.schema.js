// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Longest focus area and longest note of a session booking.
export const FOCUS_AREA_LIMIT = 60;
export const BOOKING_NOTES_LIMIT = 300;

// Validation rules of the optional fields of the booking panel.
export const bookingSchema = z.object({
  // What the member wants to work on; optional.
  focusArea: z.string().trim().max(FOCUS_AREA_LIMIT, tr('Keep the focus area under 60 characters.')).optional(),
  // A free note for the coach; optional.
  notes: z.string().trim().max(BOOKING_NOTES_LIMIT, tr('Keep your note under 300 characters.')).optional(),
});
