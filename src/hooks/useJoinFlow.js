// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API call, the error type and the form builder.
import { registerMember } from '../api/registration.api';
import { ApiError } from '../api/httpClient';
import { buildRegistrationFormData } from '../utils/buildRegistrationFormData';
// Import the step data.
import { joinSteps, planStep, stepOfApiField } from '../data/join';

// Server errors in their empty state.
const NO_ERRORS = { fields: {}, message: '' };

// Tell whether a value is a plain object: not null and not a list.
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);

// Tell whether a value is a text with at least one visible character.
const isFilledText = (value) => typeof value === 'string' && value.trim() !== '';

// Check that the register answer carries everything the payment step needs before it is used.
// The payment block must hold a numeric amount, a currency, the publishable key and the metadata object.
function isUsableRegistration(response) {
  if (!isObject(response)) return false;
  if (response.id === undefined || response.id === null || response.id === '') return false;
  const { payment } = response;
  return (
    isObject(payment) &&
    typeof payment.amount === 'number' &&
    Number.isFinite(payment.amount) &&
    isFilledText(payment.currency) &&
    isFilledText(payment.publishable_key) &&
    isObject(payment.metadata)
  );
}

// Find the step that owns the first field the backend complained about, so the member lands where the problem is.
function findStepWithError(fields) {
  const owners = Object.keys(fields).map((field) => stepOfApiField[field]).filter(Boolean);
  // Earlier steps win because they come first in the flow.
  return joinSteps.map((step) => step.id).find((id) => owners.includes(id));
}

// Own the whole signup flow: the collected data, the current step and the registration request.
// "initialReferralCode" is a referral code that came from a referral link; it fills the referral field of the details form.
export function useJoinFlow({ initialPlanId, initialMonths, initialReferralCode = '' }) {
  // Current step id.
  const [step, setStep] = useState('details');
  // Values of the details form.
  const [details, setDetails] = useState(null);
  // Accepted live selfie file and the address of its preview.
  const [photo, setPhoto] = useState(null);
  // Token of the live check the accepted photo is bound to; it stays inside the flow and is only sent with the signup.
  const [livenessToken, setLivenessToken] = useState('');
  // Selected plan id and number of months.
  const [planId, setPlanId] = useState(initialPlanId);
  const [months, setMonths] = useState(initialMonths);
  // Response of POST /public/register/ (signup id and payment block).
  const [registration, setRegistration] = useState(null);
  // True while the registration request is running.
  const [submitting, setSubmitting] = useState(false);
  // Errors reported by the backend for the last attempt.
  const [serverErrors, setServerErrors] = useState(NO_ERRORS);
  // Keep the preview address in a ref so it can be released when it is replaced or the page closes.
  const previewRef = useRef(null);
  // True while a registration request is running; it blocks a second request even before the button is disabled on screen.
  const inFlightRef = useRef(false);

  // Release the preview address of the photo.
  const releasePreview = useCallback(() => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
  }, []);
  useEffect(() => releasePreview, [releasePreview]);

  // Store the details and move on to the selfie.
  const saveDetails = useCallback((values) => {
    setDetails(values);
    setServerErrors(NO_ERRORS);
    setStep('selfie');
  }, []);

  // Store the accepted selfie together with a preview address and the token of the live check it is bound to.
  const saveVerifiedPhoto = useCallback((file, token) => {
    releasePreview();
    previewRef.current = URL.createObjectURL(file);
    setPhoto({ file, previewUrl: previewRef.current });
    setLivenessToken(token);
  }, [releasePreview]);

  // Forget the selfie and its token so a new live check can be made.
  const clearPhoto = useCallback(() => {
    releasePreview();
    setPhoto(null);
    setLivenessToken('');
  }, [releasePreview]);

  // Send the signup to the backend and open the payment step.
  const submitRegistration = useCallback(async () => {
    // Ignore a repeated press while the first request is still running.
    if (inFlightRef.current) return;
    // A signup is never sent without the checked photo and the token of its live check.
    if (!photo || !livenessToken) {
      setServerErrors({ fields: {}, message: planStep.genericError });
      return;
    }
    inFlightRef.current = true;
    setSubmitting(true);
    setServerErrors(NO_ERRORS);
    try {
      const response = await registerMember(
        buildRegistrationFormData({ details, photo: photo.file, planId, months, livenessToken }),
      );
      // An incomplete answer cannot open the payment form; keep the member on the plan step with a clear message.
      if (!isUsableRegistration(response)) {
        setServerErrors({ fields: {}, message: planStep.genericError });
        return;
      }
      setRegistration(response);
      setStep('payment');
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        // A rejected token or photo can only be repaired by a new live check, so the old photo and token are dropped first.
        if ('liveness_token' in error.fieldErrors || 'photo' in error.fieldErrors) clearPhoto();
        // Validation errors: send the member back to the step that owns the field.
        setServerErrors({ fields: error.fieldErrors, message: '' });
        const target = findStepWithError(error.fieldErrors);
        if (target) setStep(target);
      } else {
        // Business rule errors carry a message; anything else gets a generic text.
        setServerErrors({ fields: {}, message: error instanceof ApiError && error.detail ? error.detail : planStep.genericError });
      }
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  }, [details, photo, livenessToken, planId, months, clearPhoto]);

  // Values the details form starts with: what the member entered earlier, or only the referral code of a referral link.
  const detailsDefaults = details ?? (initialReferralCode ? { referralCode: initialReferralCode } : null);

  return {
    step,
    setStep,
    details,
    detailsDefaults,
    photo,
    planId,
    months,
    registration,
    submitting,
    serverErrors,
    setPlanId,
    setMonths,
    saveDetails,
    saveVerifiedPhoto,
    clearPhoto,
    submitRegistration,
  };
}
