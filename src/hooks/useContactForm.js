// Import React state.
import { useEffect, useState } from "react";
// Import form tooling.
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
// Import the validation schema and the API call.
import { contactSchema } from "../schemas/contact.schema";
import { submitContactForm } from "../api/contact.api";
// Import the texts shown to the visitor after a submission.
import { contactForm, contactResultText } from "../data/contact";
// Import the helper that lets the mascot react to the outcome of the form.
import { MASCOT_SIGNAL, notifyMascot } from "../utils/mascotEvents";

// Department selected when the form first opens.
const DEFAULT_TOPIC = contactForm.topics[0];
// HTTP status returned by the backend when too many requests were sent from the same address.
const RATE_LIMIT_STATUS = 429;
// Map the field names used by the backend to the field names used by the form; other backend keys have no field on the form.
const BACKEND_FIELD_TO_FORM_FIELD = {
  name: "fullName",
  email: "email",
  phone: "phone",
};

// Read the first message of a backend validation entry, which is normally an array of messages but may be a single string.
function firstMessage(entry) {
  // A list of messages: use the first readable one.
  if (Array.isArray(entry))
    return entry.find((item) => typeof item === "string" && item.trim()) ?? "";
  // A single message.
  return typeof entry === "string" ? entry : "";
}

// Encapsulate all logic of the booking form so the component only renders markup.
export function useContactForm() {
  // Track the submission result shown below the form.
  const [result, setResult] = useState({ status: "idle", message: "" });

  // Create the form instance with zod validation and sensible defaults.
  const form = useForm({
    mode: "onTouched",
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      topic: DEFAULT_TOPIC.value,
      subtopic: DEFAULT_TOPIC.subtopics[0].value,
      preferredTime: "morning",
      message: "",
    },
  });

  // Watch the selected department so the sub-topic list always matches it.
  const selectedTopic = form.watch("topic");
  // Sub-topics offered by the selected department.
  const subtopicOptions =
    contactForm.topics.find((item) => item.value === selectedTopic)
      ?.subtopics ?? [];
  // Preselect the first sub-topic whenever another department is chosen, because the previous choice no longer applies.
  useEffect(() => {
    // Read the sub-topics of the newly selected department.
    const options =
      contactForm.topics.find((item) => item.value === selectedTopic)
        ?.subtopics ?? [];
    // Apply the first sub-topic when the current one does not belong to the department.
    if (
      options.length > 0 &&
      !options.some((option) => option.value === form.getValues("subtopic"))
    ) {
      form.setValue("subtopic", options[0].value, { shouldValidate: false });
    }
  }, [selectedTopic, form]);

  // Show the failure below the form and let the mascot show concern.
  const reportFailure = (message) => {
    // Display the message of the failure.
    setResult({ status: "error", message });
    // Let the mascot show concern.
    notifyMascot(MASCOT_SIGNAL.FORM_ERROR);
  };

  // Place the validation messages of the backend on the matching fields and return the messages that belong to no field.
  const applyFieldErrors = (fieldErrors) => {
    // Collect the messages of keys that have no matching field on the form.
    const generalMessages = [];
    // Go through every key of the validation answer of the backend.
    Object.entries(fieldErrors).forEach(([key, entry]) => {
      // Read the first message of this key.
      const message = firstMessage(entry);
      // Ignore keys without a readable message.
      if (!message) return;
      // Find the field of the form that matches the backend key.
      const field = BACKEND_FIELD_TO_FORM_FIELD[key];
      if (field) {
        // Mark the matching field with the message of the backend.
        form.setError(field, { type: "server", message });
      } else {
        // Keep the message for the result area because no field can show it.
        generalMessages.push(message);
      }
    });
    return generalMessages;
  };

  // Handle a valid submission by calling the API layer and reporting the outcome; an invalid submission is reported to the mascot.
  const onSubmit = form.handleSubmit(
    async (values) => {
      try {
        // Send the booking request.
        await submitContactForm(values);
        // Confirm success to the visitor and reset the form.
        setResult({ status: "success", message: contactResultText.success });
        form.reset();
        // Let the mascot celebrate.
        notifyMascot(MASCOT_SIGNAL.FORM_SUCCESS);
      } catch (error) {
        // Too many requests from the same address: tell the visitor to try again later.
        if (error?.status === RATE_LIMIT_STATUS) {
          reportFailure(contactResultText.rateLimited);
          return;
        }
        // Validation errors: mark the matching fields and show the remaining messages, or the generic text, in the result area.
        if (
          error?.status === 400 &&
          error.fieldErrors &&
          Object.keys(error.fieldErrors).length > 0
        ) {
          const generalMessages = applyFieldErrors(error.fieldErrors);
          reportFailure(
            generalMessages.length > 0
              ? generalMessages.join(" ")
              : contactResultText.error,
          );
          return;
        }
        // Unreachable server or any other failure: show a friendly error without exposing technical details.
        reportFailure(contactResultText.error);
      }
    },
    () => {
      // Tell the mascot that some fields need attention; the form then moves the focus to the first invalid field.
      notifyMascot(MASCOT_SIGNAL.FORM_INVALID);
    },
  );

  // Expose everything the component needs.
  return { form, onSubmit, result, subtopicOptions };
}
