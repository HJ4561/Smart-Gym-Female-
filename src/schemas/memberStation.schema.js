// Import zod for declarative form validation.
import { z } from 'zod';

// Validation rule of the QR tag field on the machine guide and on the dashboard; tags look like "SG-MCH-0B1022" and are not case sensitive.
export const stationTagSchema = z.object({
  tag: z
    .string()
    .trim()
    .regex(/^SG-MCH-[A-Z0-9]{4,12}$/i, 'Enter the tag printed on the machine, for example SG-MCH-0B1022.'),
});
