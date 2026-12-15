// Import React state helpers.
import { useRef, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the error type and the texts.
import { reviewSchema } from '../schemas/review.schema';
import { ApiError } from '../api/httpClient';
import { reviewsText } from '../data/member/reviews';

// Fields of the review form that the backend can report errors for.
const FIELDS = ['rating', 'comment'];

// Take the first message of a backend field error, which is an array of messages or a single text.
function firstMessage(value) {
  return Array.isArray(value) ? String(value[0] ?? '') : String(value ?? '');
}

// Own the review form that courses and coaches share: validation, the request and the message that follows it.
// submitReview({ rating, comment }) must return a promise that gives the message of the backend; the comment key is left out when the comment is empty.
// The optional initial review fills the form, and onSaved runs after the review was stored.
export function useReviewForm(submitReview, { initial, onSaved } = {}) {
  // Result of the last submission: "idle", "success", "info" (for example an earlier review exists) or "error".
  const [result, setResult] = useState({ status: 'idle', message: '' });
  // True while the request is running.
  const [submitting, setSubmitting] = useState(false);
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // Create the form with zod validation.
  const form = useForm({ mode: 'onTouched', resolver: zodResolver(reviewSchema), defaultValues: { rating: initial?.rating ? String(initial.rating) : '', comment: initial?.comment ?? '' } });

  // Show the messages of the backend next to their fields and return the ones that belong to no field.
  const showFieldErrors = (fieldErrors) => {
    const leftovers = [];
    Object.entries(fieldErrors).forEach(([key, messages]) => {
      if (FIELDS.includes(key)) form.setError(key, { type: 'server', message: firstMessage(messages) });
      else leftovers.push(firstMessage(messages));
    });
    return leftovers.filter(Boolean);
  };

  // Send a valid review and translate the answer into a status and a message.
  const onSubmit = form.handleSubmit(async (values) => {
    if (running.current) return;
    running.current = true;
    setSubmitting(true);
    setResult({ status: 'idle', message: '' });
    const comment = values.comment?.trim() ?? '';
    try {
      const detail = await submitReview({ rating: Number(values.rating), ...(comment ? { comment } : {}) });
      const message = detail || reviewsText.thanks;
      setResult({ status: 'success', message });
      onSaved?.(message);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400 && /already reviewed|قيّمت هذه الدورة مسبقًا/i.test(error.detail)) {
        // The member reviewed before: a calm message replaces the form.
        setResult({ status: 'info', message: error.detail });
      } else if (error instanceof ApiError && error.status === 400 && Object.keys(error.fieldErrors).length > 0) {
        const leftovers = showFieldErrors(error.fieldErrors);
        if (leftovers.length > 0) setResult({ status: 'error', message: leftovers.join(' ') });
      } else {
        setResult({ status: 'error', message: error instanceof ApiError && error.detail ? error.detail : reviewsText.errorMessage });
      }
    } finally {
      running.current = false;
      setSubmitting(false);
    }
  });

  // Expose everything the component needs.
  return { form, onSubmit, submitting, status: result.status, message: result.message };
}
