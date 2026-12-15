// Import the router hook that reads the payment id from the address.
import { useSearchParams } from 'react-router-dom';
// Import the SEO helper and the result card.
import Seo from '../../components/layout/Seo';
import MemberPaymentResult from '../../components/member-payments/MemberPaymentResult';
// Import the verification hook.
import { usePaymentResult } from '../../hooks/usePaymentResult';
import { t as tr } from '../../i18n/translate';

// Page Moyasar sends the member back to after a card payment (/member/payments/result?id=<payment id>&status=...).
// The status in the address is ignored on purpose; the backend verifies the payment itself.
export default function MemberPaymentResultPage() {
  // Read the payment id from the address.
  const [searchParams] = useSearchParams();
  const paymentId = (searchParams.get('id') ?? '').trim();
  // Ask the backend for the real payment state.
  const { phase, intent, error, retry, checkAgain } = usePaymentResult(paymentId);

  // Render the result card inside the normal member page spacing; the page is never indexed.
  return (
    <>
      <Seo title={tr("Payment result")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <section aria-label={tr("Payment result")} data-guide="payment-result" className="py-4 md:py-8">
          <MemberPaymentResult phase={phase} intent={intent} error={error} onRetry={retry} onCheckAgain={checkAgain} />
        </section>
      </div>
    </>
  );
}
