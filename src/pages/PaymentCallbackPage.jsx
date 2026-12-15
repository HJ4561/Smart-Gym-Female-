// Import the router hook that reads the payment id from the address.
import { useSearchParams } from "react-router-dom";
// Import the SEO helper and shared pieces.
import Seo from "../components/layout/Seo";
import Container from "../components/ui/Container";
import PaymentResult from "../components/join/PaymentResult";
// Import the verification hook.
import { usePaymentVerification } from "../hooks/usePaymentVerification";
import { t as tr } from '../i18n/translate';

// Page Moyasar sends the member back to after paying (/join/payment-callback?id=<payment id>&status=...).
// The status in the address is ignored on purpose; the backend verifies the payment itself.
export default function PaymentCallbackPage() {
  // Read the payment id from the address.
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("id");
  // Ask the backend for the real payment state.
  const { phase, result, error, retry, checkStatus } = usePaymentVerification(paymentId);

  // Render the result card; the page is never indexed.
  return (
    <>
      <Seo title={tr("Payment")} noindex />
      <section data-guide="payment-result" aria-label={tr("Payment result")} className="py-10 md:py-14">
        <Container>
          <PaymentResult phase={phase} result={result} error={error} onRetry={retry} onCheckStatus={checkStatus} />
        </Container>
      </section>
    </>
  );
}
