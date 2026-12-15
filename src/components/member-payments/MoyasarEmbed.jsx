// Import React helpers.
import { useCallback } from 'react';
// Import shared pieces.
import AsyncState from '../ui/AsyncState';
// Import the shared form loader, the route, the API call, the texts and the formatters.
import { useMoyasarEmbed } from '../../hooks/useMoyasarEmbed';
import { MEMBER_ROUTES } from '../../constants/routes';
import { attachIntentPayment } from '../../api/payments.api';
import { paymentsText } from '../../data/member/payments';
import { halalasToRiyals } from '../../utils/planPricing';
import { formatPrice } from '../../utils/formatPrice';

// Secure Moyasar card form of the member checkout. The amount comes from the payment block of the backend, never from the browser.
export default function MoyasarEmbed({ payment, intentId }) {
  // Read the texts and the icon of the form.
  const { formAmountLabel, formLoading, formError, formNote, formIcon: LockIcon } = paymentsText.checkout;
  // Link the Moyasar payment to the intent before any 3-D Secure redirect.
  const onCompleted = useCallback((paymentId) => attachIntentPayment(intentId, paymentId), [intentId]);
  // Load and initialise the Moyasar form; the member returns to the result page after paying.
  const { status, retry } = useMoyasarEmbed({ payment, callbackPath: MEMBER_ROUTES.PAYMENT_RESULT, onCompleted });

  // Render the amount, the description and the form host.
  return (
    <div>
      {/* Amount charged, converted from halalas to riyals for display. */}
      <div className="rounded-2xl bg-gold-soft px-4 py-3">
        <p className="text-[11px] font-semibold text-charcoal/70">{payment.description}</p>
        <p className="mt-1 text-xs font-bold">
          {formAmountLabel}:{' '}
          <span className="text-lg font-extrabold">
            {payment.currency} {formatPrice(halalasToRiyals(payment.amount))}
          </span>
        </p>
      </div>

      {/* The form host stays mounted so the Moyasar library can draw into it. */}
      <div className="mt-3">
        {status !== 'ready' && <AsyncState loading={status === 'loading'} error={status === 'error' ? new Error(formError) : null} onRetry={retry} loadingLabel={formLoading} errorMessage={formError} />}
        <div className="mysr-form" />
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <LockIcon aria-hidden="true" className="size-3.5 shrink-0" />
        {formNote}
      </p>
    </div>
  );
}
