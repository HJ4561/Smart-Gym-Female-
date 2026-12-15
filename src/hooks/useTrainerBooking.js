// Import React helpers.
import { useCallback, useRef, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API call, the error type and the texts.
import { bookingSchema } from '../schemas/booking.schema';
import { bookSession } from '../api/trainers.api';
import { ApiError } from '../api/httpClient';
import { trainerDetailText } from '../data/member/trainerDetail';

// Blank values of the optional booking fields.
const EMPTY_VALUES = { focusArea: '', notes: '' };

// Own the booking form of the coach page: the optional fields, the chosen slot, the request and the session that results from it.
// onBooked runs after a slot was reserved; onConflict runs when somebody else took the slot first.
export function useTrainerBooking({ trainerId, onBooked, onConflict }) {
  // Start time of the chosen slot, or null.
  const [slot, setSlot] = useState(null);
  // Session that was created, or null.
  const [booked, setBooked] = useState(null);
  // True while the request is running and the message of the last failure.
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // Create the form with zod validation.
  const form = useForm({ mode: 'onTouched', resolver: zodResolver(bookingSchema), defaultValues: EMPTY_VALUES });

  // Reserve the chosen slot with the optional fields.
  const onSubmit = form.handleSubmit(async (values) => {
    if (running.current) return;
    if (!slot) {
      setErrorMessage(trainerDetailText.pickSlot);
      return;
    }
    running.current = true;
    setSubmitting(true);
    setErrorMessage('');
    try {
      const session = await bookSession({ trainerId, scheduledAt: slot, focusArea: values.focusArea?.trim() ?? '', notes: values.notes?.trim() ?? '' });
      setBooked(session);
      onBooked?.(session);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        // The slot was just taken: the chosen slot is dropped and the page loads the slots again.
        setSlot(null);
        onConflict?.();
      }
      setErrorMessage(error instanceof ApiError && error.detail ? error.detail : trainerDetailText.errorMessage);
    } finally {
      running.current = false;
      setSubmitting(false);
    }
  });

  // Return the panel to its starting state so another slot can be booked.
  const reset = useCallback(() => {
    setSlot(null);
    setBooked(null);
    setErrorMessage('');
    form.reset(EMPTY_VALUES);
  }, [form]);

  // Expose everything the component needs.
  return { form, slot, setSlot, onSubmit, submitting, errorMessage, booked, reset };
}
