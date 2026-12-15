// Import React helpers.
import { useRef, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the schema, the API call, the error type and the texts.
import { waterLogSchema } from '../schemas/waterLog.schema';
import { addWater } from '../api/nutrition.api';
import { ApiError } from '../api/httpClient';
import { nutritionText } from '../data/member/nutrition';

// Blank value of the custom amount field.
const EMPTY_VALUES = { amount: '' };

// Own the water card: the custom amount form, adding water and the total that the backend answers with.
// onChanged runs after water was added so the tracker can load the new numbers.
export function useWaterLog({ onChanged } = {}) {
  // True while a request is running and the message of the last failure.
  const [adding, setAdding] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // Total of the day in millilitres as the backend answered it; null until a request has answered.
  const [amountMl, setAmountMl] = useState(null);
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // Create the form of the custom amount with zod validation.
  const form = useForm({ mode: 'onTouched', resolver: zodResolver(waterLogSchema), defaultValues: EMPTY_VALUES });

  // Add an amount of water; the result tells whether the request succeeded.
  const add = async (ml) => {
    if (running.current) return false;
    running.current = true;
    setAdding(true);
    setErrorMessage('');
    try {
      const water = await addWater(ml);
      setAmountMl(water.amountMl);
      onChanged?.();
      return true;
    } catch (error) {
      setErrorMessage(error instanceof ApiError && error.detail ? error.detail : nutritionText.water.errorMessage);
      return false;
    } finally {
      running.current = false;
      setAdding(false);
    }
  };

  // Validate the custom field first, then add the amount and clear the field after a success.
  const onSubmitCustom = form.handleSubmit(async (values) => {
    if (await add(Number(values.amount))) form.reset(EMPTY_VALUES);
  });

  // Expose the state and the actions.
  return { form, add, onSubmitCustom, adding, errorMessage, amountMl };
}
