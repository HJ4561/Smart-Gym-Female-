// Import React helpers.
import { useRef, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API calls, the error type and the texts.
import { mealLogSchema } from '../schemas/mealLog.schema';
import { logMeal, removeMeal } from '../api/nutrition.api';
import { ApiError } from '../api/httpClient';
import { nutritionText } from '../data/member/nutrition';

// Blank values of the meal form.
const EMPTY_VALUES = { name: '', type: nutritionText.meals.defaultType, calories: '', protein: '', carbs: '', fat: '' };

// Form fields that belong to the field names of the backend.
// Backend field → form field, so a server error shows under the field it is about.
const FIELD_NAMES = { description: 'name', meal_type: 'type', calories: 'calories', protein_g: 'protein', carbs_g: 'carbs', fats_g: 'fat' };

// Read the first message of a field error, which the backend sends as a list of messages.
function firstMessage(messages) {
  return [messages].flat().find((message) => typeof message === 'string') ?? '';
}

// Own the meal form of the macro tracker: the form, its open state, saving a meal and removing one.
// onChanged runs after a meal was saved or removed so the tracker can load the new numbers.
export function useMealLog({ onChanged } = {}) {
  // Whether the meal form is open.
  const [formOpen, setFormOpen] = useState(false);
  // True while a meal is being saved and the message of the last failure.
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // Identifier of the meal that is being removed, or null.
  const [removingId, setRemovingId] = useState(null);
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const saving = useRef(false);
  const removing = useRef(false);

  // Create the form with zod validation.
  const form = useForm({ mode: 'onTouched', resolver: zodResolver(mealLogSchema), defaultValues: EMPTY_VALUES });

  // Save a valid meal, then reset and close the form and let the tracker load the new numbers.
  const onSubmit = form.handleSubmit(async (values) => {
    if (saving.current) return;
    saving.current = true;
    setSubmitting(true);
    setErrorMessage('');
    try {
      await logMeal({ type: values.type, name: values.name, calories: values.calories, protein: values.protein, carbs: values.carbs, fats: values.fat });
      form.reset(EMPTY_VALUES);
      setFormOpen(false);
      onChanged?.();
    } catch (error) {
      // Messages of the backend for a single field are shown on that field; anything else becomes one message under the list.
      const mapped = error instanceof ApiError ? Object.entries(error.fieldErrors ?? {}).filter(([field]) => FIELD_NAMES[field]) : [];
      if (mapped.length > 0) {
        mapped.forEach(([field, messages]) => form.setError(FIELD_NAMES[field], { type: 'server', message: firstMessage(messages) }));
      } else {
        setErrorMessage(error instanceof ApiError && error.detail ? error.detail : nutritionText.meals.errorMessage);
      }
    } finally {
      saving.current = false;
      setSubmitting(false);
    }
  });

  // Remove one meal; a meal that is already gone (404) is dropped from the list by loading it again.
  const remove = async (id) => {
    if (removing.current) return;
    removing.current = true;
    setRemovingId(id);
    setErrorMessage('');
    try {
      await removeMeal(id);
      onChanged?.();
    } catch (error) {
      setErrorMessage(error instanceof ApiError && error.detail ? error.detail : nutritionText.meals.removeError);
      if (error instanceof ApiError && error.status === 404) onChanged?.();
    } finally {
      removing.current = false;
      setRemovingId(null);
    }
  };

  // Expose the state and the actions.
  return { form, onSubmit, formOpen, setFormOpen, submitting, errorMessage, removingId, remove };
}
