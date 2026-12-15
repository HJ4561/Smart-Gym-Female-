// Import React helpers.
import { useCallback } from 'react';
// Import the shared form loader, the signup route and the signup API call.
import { useMoyasarEmbed } from './useMoyasarEmbed';
import { ROUTES } from '../constants/routes';
import { attachPayment } from '../api/registration.api';

// Load the Moyasar payment form of the signup.
// The payment block is the one returned by the register endpoint and is passed through unchanged.
export function useMoyasarForm(payment, registrationId) {
  // Link the payment to the signup before any 3-D Secure redirect.
  const onCompleted = useCallback((paymentId) => attachPayment(registrationId, paymentId), [registrationId]);
  // The member returns to the signup callback page after paying.
  return useMoyasarEmbed({ payment, callbackPath: ROUTES.PAYMENT_CALLBACK, onCompleted });
}
