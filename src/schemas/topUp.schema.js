// Import zod for declarative form validation.
import { z } from 'zod';
import { t as tr } from '../i18n/translate';

// Build the validation rules of the custom top-up field for a given free room (the amount the locker can still take, in riyals).
// The field is text: digits only, a whole number from 1 up to the room.
export function topUpSchema(room) {
  // Message for text that is not a whole amount of at least one riyal.
  const wholeMessage = tr('Enter a whole amount in SAR.');
  // Message for an amount that is larger than the free room.
  const roomMessage = tr(`The most you can add now is SAR ${room}.`);
  return z.object({
    amount: z
      .string()
      .trim()
      .superRefine((value, context) => {
        // Letters, decimals, an empty field and zero all fail with the first message.
        if (!/^\d+$/.test(value) || Number(value) < 1) {
          context.addIssue({ code: 'custom', message: wholeMessage });
          return;
        }
        // A whole amount that does not fit into the free room fails with the second message.
        if (Number(value) > room) context.addIssue({ code: 'custom', message: roomMessage });
      }),
  });
}
