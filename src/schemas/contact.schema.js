// Import zod for declarative form validation.
import { z } from "zod";
// Import the helper that adds the character check of a shared field rule to a schema.
import { refineAllowedCharacters } from "./ruleRefinement";
import { t as tr } from '../i18n/translate';

// Allowed sub-topic values of every department offered by the booking form.
export const SUBTOPIC_VALUES_BY_TOPIC = {
  // Membership department.
  membership: [
    "tiers-upgrades",
    "freezes-travel-holds",
    "guest-passes",
    "corporate-fleet-licensing",
  ],
  // Biometrics department.
  biometrics: [
    "sensor-pairing",
    "pass-iris-issues",
    "telemetry-data-export",
    "hardware-serials",
  ],
  // Private coach department.
  "private-coach": [
    "private-coaching-match",
    "program-audit",
    "small-group-sessions",
  ],
  // Billing and operations department.
  "billing-ops": [
    "invoice-query",
    "payment-methods",
    "refund-status",
    "arena-slot-billing",
  ],
};
// Allowed departments offered by the booking form.
export const TOPIC_VALUES = Object.keys(SUBTOPIC_VALUES_BY_TOPIC);
// Allowed preferred time slots offered by the booking form.
export const TIME_VALUES = ["morning", "afternoon", "evening"];

// Validation rules for the free-trial booking form.
export const contactSchema = z
  .object({
    // Full name must contain at least two characters.
    fullName: refineAllowedCharacters(
      z
        .string()
        .trim()
        .min(2, tr("Please enter your full name."))
        .max(60, tr("Name is too long.")),
      { kind: "personName" },
    ),
    // Phone must look like a real number: optional plus sign, then 10 to 14 digits (spaces and dashes allowed).
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9\s-]{10,16}$/, tr("Please enter a valid phone number.")),
    // Email is required and must be a valid address; the empty check runs first so a blank field gets the clearer message.
    email: z
      .string()
      .trim()
      .min(1, tr("Please enter your email address."))
      .max(254, tr("The email address is too long."))
      .pipe(z.email(tr("Please enter a valid email address."))),
    // Department must be one of the predefined options.
    topic: z.enum(TOPIC_VALUES, { error: tr("Please choose a department.") }),
    // Sub-topic must be chosen; its membership in the selected department is checked below.
    subtopic: z.string().min(1, tr("Please choose a sub-topic.")),
    // Preferred time must be one of the predefined slots.
    preferredTime: z.enum(TIME_VALUES, {
      error: tr("Please choose a preferred time."),
    }),
    // Notes are optional and capped to keep the message readable.
    message: z
      .string()
      .trim()
      .max(500, tr("Please keep this under 500 characters.")),
  })
  // The sub-topic has to belong to the selected department, so a stale value can never reach the backend.
  .superRefine((values, context) => {
    // Read the sub-topics that are valid for the selected department.
    const allowed = SUBTOPIC_VALUES_BY_TOPIC[values.topic] ?? [];
    // Report the problem on the sub-topic field when the value is not one of them.
    if (values.subtopic && !allowed.includes(values.subtopic)) {
      context.addIssue({
        code: "custom",
        path: ["subtopic"],
        message: tr("Please choose a sub-topic."),
      });
    }
  });
