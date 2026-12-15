// Import React helpers and the form tooling.
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the API call, the error type, the schema, the builders, the quote hook and the texts.
import { createWalkIn } from '../api/deskWalkIn.api';
import { ApiError } from '../api/httpClient';
import { deskWalkInSchema } from '../schemas/deskWalkIn.schema';
import { buildWalkInFormData } from '../utils/buildWalkInFormData';
import { useWalkInQuote } from './useWalkInQuote';
import { deskWalkInText } from '../data/desk/walkIn';

// Blank values of the details form; the gender starts on the first option of the public signup.
const EMPTY_DETAILS = { iqamaNumber: '', fullName: '', email: '', phone: '', age: '', gender: 'female', address: '' };
// Blank choices of plan, length and facilities.
const EMPTY_CHOICE = { planId: null, months: 1, facilityIds: [] };
// Blank problems of the parts that are not fields of the details form.
const NO_PROBLEMS = { photo: '', plan: '', payment: '', message: '' };

// Maps the field names of the backend to the fields of the details form.
const FORM_FIELD_OF_API_FIELD = {
  iqama_number: 'iqamaNumber',
  full_name: 'fullName',
  email: 'email',
  phone: 'phone',
  age: 'age',
  gender: 'gender',
  address: 'address',
};

// Join the messages of one field of a backend answer into one sentence.
const joinMessages = (messages) => [].concat(messages).filter(Boolean).join(' ');

// Own the walk-in form: the details, the photo, the plan choice, the payment, the price, the request and the result.
export function useWalkInForm() {
  // Read the texts used for the checks.
  const { photo: photoText, plan: planText, payment: paymentText, genericError } = deskWalkInText;
  // Details form with the same rules as the public signup.
  const form = useForm({ resolver: zodResolver(deskWalkInSchema), mode: 'onTouched', defaultValues: EMPTY_DETAILS });
  // Photo, plan choice, payment and slip number.
  const [photo, setPhoto] = useState(null);
  const [choice, setChoice] = useState(EMPTY_CHOICE);
  const [payment, setPayment] = useState('');
  const [reference, setReference] = useState('');
  // Problems of the parts outside the details form, the request state and the created member.
  const [problems, setProblems] = useState(NO_PROBLEMS);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  // Price of the chosen plan, asked from the backend.
  const quote = useWalkInQuote(choice);

  // Change part of the plan choice and forget the plan problem.
  const changeChoice = useCallback((changes) => {
    setChoice((current) => ({ ...current, ...changes }));
    if ('planId' in changes) setProblems((current) => ({ ...current, plan: '' }));
  }, []);
  // Store or remove the photo and forget its problem.
  const changePhoto = useCallback((file) => {
    setPhoto(file);
    setProblems((current) => ({ ...current, photo: '' }));
  }, []);
  // Store the payment and forget its problem.
  const changePayment = useCallback((value) => {
    setPayment(value);
    setProblems((current) => ({ ...current, payment: '' }));
  }, []);

  // Send the request once the details are valid; the backend refusals are shown next to the parts they belong to.
  const send = async (details) => {
    // Parts outside the details form are checked together, so every missing part is shown at once.
    const missing = {
      photo: photo ? '' : photoText.errors.missing,
      plan: choice.planId ? '' : planText.missing,
      payment: payment ? '' : paymentText.missing,
    };
    if (missing.photo || missing.plan || missing.payment) {
      setProblems({ ...NO_PROBLEMS, ...missing });
      return;
    }
    setProblems(NO_PROBLEMS);
    setBusy(true);
    try {
      const result = await createWalkIn(
        buildWalkInFormData({ details, photo, planId: choice.planId, months: choice.months, facilityIds: choice.facilityIds, payment, paymentReference: payment === 'card_terminal' ? reference.trim() : '' }),
      );
      setCreated({ result, iqama: details.iqamaNumber });
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        // Fields of the details form get their message below the input; the others are shown next to their section.
        const next = { ...NO_PROBLEMS };
        Object.entries(error.fieldErrors).forEach(([apiField, messages]) => {
          const formField = FORM_FIELD_OF_API_FIELD[apiField];
          if (formField) form.setError(formField, { type: 'server', message: joinMessages(messages) });
          else if (apiField === 'photo') next.photo = joinMessages(messages);
          else if (apiField === 'plan' || apiField === 'duration_months' || apiField === 'facilities') next.plan = joinMessages(messages);
          else if (apiField === 'payment' || apiField === 'payment_reference') next.payment = joinMessages(messages);
          else next.message = [next.message, joinMessages(messages)].filter(Boolean).join(' ');
        });
        setProblems(next);
      } else {
        setProblems({ ...NO_PROBLEMS, message: error instanceof ApiError && error.detail ? error.detail : genericError });
      }
    } finally {
      setBusy(false);
    }
  };

  // Form submit handler: the missing parts are reported even when the details form itself is invalid.
  const submit = (event) => {
    if (busy) {
      event.preventDefault();
      return undefined;
    }
    const outcome = form.handleSubmit(send)(event);
    if (!photo || !choice.planId || !payment) {
      setProblems({ ...NO_PROBLEMS, photo: photo ? '' : photoText.errors.missing, plan: choice.planId ? '' : planText.missing, payment: payment ? '' : paymentText.missing });
    }
    return outcome;
  };

  // Clear everything for the next person at the desk.
  const reset = () => {
    form.reset(EMPTY_DETAILS);
    setPhoto(null);
    setChoice(EMPTY_CHOICE);
    setPayment('');
    setReference('');
    setProblems(NO_PROBLEMS);
    setCreated(null);
  };

  return { form, photo, changePhoto, choice, changeChoice, payment, changePayment, reference, setReference, problems, busy, quote, created, submit, reset };
}
