// Import React helpers.
import { useRef, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the loader, the schema, the API calls, the error type and the texts.
import { useApiResource } from './useApiResource';
import { planRequestSchema } from '../schemas/planRequest.schema';
import { getActivePlan, requestPlan } from '../api/nutrition.api';
import { ApiError } from '../api/httpClient';
import { nutritionistDetailText } from '../data/member/nutritionistDetail';

// Blank value of the goal field.
const EMPTY_VALUES = { goal: '' };

// Own the plan request panel of the specialist page: the goal form, the request and the plan that results from it.
// currentPlan is the plan the member already has, or null; a failure while loading it is ignored because the panel works without it.
export function usePlanRequest({ nutritionistId }) {
  // The plan that was created, or null.
  const [plan, setPlan] = useState(null);
  // True while the request is running and the message of the last failure.
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // Load the plan the member has today so the panel can name it.
  const current = useApiResource(getActivePlan);

  // Create the form with zod validation.
  const form = useForm({ mode: 'onTouched', resolver: zodResolver(planRequestSchema), defaultValues: EMPTY_VALUES });

  // Send the request with the chosen goal and keep the plan that comes back.
  const onSubmit = form.handleSubmit(async (values) => {
    if (running.current) return;
    running.current = true;
    setSubmitting(true);
    setErrorMessage('');
    try {
      setPlan(await requestPlan({ nutritionistId, goal: values.goal }));
    } catch (error) {
      setErrorMessage(error instanceof ApiError && error.detail ? error.detail : nutritionistDetailText.errorMessage);
    } finally {
      running.current = false;
      setSubmitting(false);
    }
  });

  // Expose everything the panel needs.
  return { form, onSubmit, submitting, plan, errorMessage, currentPlan: current.data ?? null };
}
