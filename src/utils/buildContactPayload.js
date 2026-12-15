// Import the form options so the request carries the codes and readable labels the backend expects.
import { contactForm } from "../data/contact";
import { t as tr } from '../i18n/translate';

// Language of the visitor facing text of the website.
const CONTACT_LANGUAGE = "en";
// Text sent in place of the visitor message when the optional notes field was left empty.
const EMPTY_MESSAGE_TEXT = tr("No additional notes");

// Find the readable label of a selected option; fall back to the raw value when the option is unknown.
function getOptionLabel(options, value) {
  // Look for the option whose value matches the submitted value.
  return options.find((option) => option.value === value)?.label ?? value;
}

// Convert the values of the booking form into the body expected by the contact endpoint of the backend.
export function buildContactPayload(values) {
  // Find the department chosen by the visitor.
  const topic = contactForm.topics.find((item) => item.value === values.topic);
  // Use the notes of the visitor, or a neutral sentence when there are none.
  const notes = values.message?.trim() || EMPTY_MESSAGE_TEXT;
  return {
    // Full name of the visitor, already trimmed by the form schema.
    name: values.fullName,
    // Email address of the visitor, used by the team to reply.
    email: values.email,
    // Phone number of the visitor, also used for WhatsApp.
    phone: values.phone,
    // Topic code of the department chosen by the visitor.
    topic: topic?.apiValue ?? values.topic,
    // Readable label of the sub-topic chosen within that department.
    subtopic: getOptionLabel(topic?.subtopics ?? [], values.subtopic),
    // Two paragraphs: the preferred time of day first, then the notes of the visitor.
    message: tr(`Preferred time: ${getOptionLabel(contactForm.times, values.preferredTime)}\n\n${notes}`),
    // Language of the visitor.
    lang: CONTACT_LANGUAGE,
  };
}
