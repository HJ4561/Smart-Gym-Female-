// Import React helpers.
import { useState } from 'react';
// Import the API calls, the form helpers and the shared hook.
import { activateZatcaDevice, getZatcaProductionCertificate, runZatcaChecks, startZatcaOnboarding, submitZatcaOtp } from '../api/adminZatca.api';
import { buildOnboardingBody, parseOtp } from '../utils/buildZatcaForms';
import { deriveOnboardingStep, deriveUiStep } from '../utils/buildZatcaModel';
import { useAdminMutation } from './useAdminMutation';

// Choose the environment the select starts with: the sandbox when the backend offers it, otherwise the first one.
function defaultEnvironment(environments) {
  if (environments.some((item) => item.value === 'sandbox')) return 'sandbox';
  return environments[0]?.value ?? 'sandbox';
}

// Own the go-live page: the current step, the draft of the environment choice, the code of the OTP step and the actions of the steps.
// Every action answers with the whole status object, which is handed to "applyStatus"; nothing is loaded again.
export function useZatcaGoLive({ status, applyStatus }) {
  // The five actions share one mutation, so only one step runs at a time and a refusal is shown once.
  const mutation = useAdminMutation();
  // Step of the backend (1 to 5) and the step of the page (1 to 6) that follows it.
  const step = deriveOnboardingStep(status);
  // Stage of the steps that happen before a device exists (1 choose, 2 check the details, 3 create the device).
  const [stage, setStage] = useState(1);
  const uiStep = deriveUiStep(status, stage);
  const deviceId = status.onboarding?.id ?? null;

  // Draft of step 1 and of step 2.
  const [draft, setDraft] = useState(() => ({ environment: defaultEnvironment(status.environments), b2b: true, confirmProduction: false }));
  const [otp, setOtpState] = useState('');
  const [otpError, setOtpError] = useState('');
  // Whether the question of step 5 is open.
  const [activateOpen, setActivateOpen] = useState(false);

  // Change one field of the step 1 draft; switching the environment takes back the production confirmation.
  const setDraftField = (name, value) => setDraft((current) => ({ ...current, [name]: value, ...(name === 'environment' ? { confirmProduction: false } : {}) }));
  // Change the code and forget its message.
  const setOtp = (value) => {
    setOtpState(value);
    setOtpError('');
  };

  // The production environment needs its extra confirmation before the connection can start.
  const canStart = draft.environment !== '' && (draft.environment !== 'production' || draft.confirmProduction);

  // Run one call; a success replaces the status.
  const perform = async (request) => {
    const result = await mutation.run(request);
    if (result.ok) applyStatus(result.value);
    return result.ok;
  };

  // Step 1: start the connection of a new device.
  const start = async () => {
    if (!canStart) return;
    const ok = await perform(() => startZatcaOnboarding(buildOnboardingBody(draft)));
    if (ok) {
      setOtpState('');
      setOtpError('');
      setStage(1);
    }
  };
  // Step 2: send the one-time code.
  const verifyOtp = async () => {
    const parsed = parseOtp(otp);
    if (parsed.error) {
      setOtpError(parsed.error);
      return;
    }
    if (await perform(() => submitZatcaOtp(deviceId, parsed.value))) setOtpState('');
  };
  // Step 3: run the compliance checks.
  const runChecks = () => perform(() => runZatcaChecks(deviceId));
  // Step 4: get the production certificate.
  const getCertificate = () => perform(() => getZatcaProductionCertificate(deviceId));
  // Step 5: activate the device after the confirmation.
  const activate = async () => {
    if (await perform(() => activateZatcaDevice(deviceId))) {
      setActivateOpen(false);
      setStage(1);
    }
  };

  return {
    step,
    uiStep,
    stage,
    setStage,
    draft,
    setDraftField,
    canStart,
    otp,
    setOtp,
    otpError,
    activateOpen,
    openActivate: () => setActivateOpen(true),
    closeActivate: () => setActivateOpen(false),
    busy: mutation.busy,
    error: mutation.error || Object.values(mutation.fieldErrors)[0] || '',
    start,
    verifyOtp,
    runChecks,
    getCertificate,
    activate,
  };
}
