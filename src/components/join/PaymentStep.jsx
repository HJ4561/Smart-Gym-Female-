// Import icons.
import { MdArrowBack, MdLock } from "react-icons/md";
// Import shared pieces.
import Button from "../ui/Button";
import AsyncState from "../ui/AsyncState";
// Import the Moyasar hook, helpers and content.
import { useMoyasarForm } from "../../hooks/useMoyasarForm";
import { halalasToRiyals } from "../../utils/planPricing";
import { formatPrice } from "../../utils/formatPrice";
import { paymentStep } from "../../data/join";
import { t as tr } from '../../i18n/translate';

// Last step of the signup: the Moyasar payment form. The amount comes from the register response, never from the browser.
export default function PaymentStep({ registration, onBack }) {
  // The payment block of the register response, passed to Moyasar unchanged.
  const { payment } = registration;
  // Load and initialise the Moyasar form.
  const { status, retry } = useMoyasarForm(payment, registration.id);

  // Render the amount, the description and the form host.
  return (
    <div>
      <h2 className="text-lg font-extrabold tracking-tight sm:text-xl">{paymentStep.title}</h2>
      <p className="mt-0.5 text-xs text-muted">{paymentStep.description}</p>

      {/* Amount charged, converted from halalas to riyals for display. */}
      <div className="mt-3 rounded-2xl bg-gold-soft px-4 py-3">
        <p className="text-[11px] font-semibold text-charcoal/70">{payment.description}</p>
        <p className="mt-1 text-xs font-bold">
          {paymentStep.totalLabel}:{" "}
          <span className="text-lg font-extrabold">
            {payment.currency} {formatPrice(halalasToRiyals(payment.amount))}
          </span>
        </p>
      </div>

      {/* The form host stays mounted so the Moyasar library can draw into it. */}
      <div className="mt-3">
        {status !== "ready" && (
          <AsyncState
            loading={status === "loading"}
            error={status === "error" ? new Error(paymentStep.error) : null}
            onRetry={retry}
            loadingLabel={paymentStep.loading}
            errorMessage={paymentStep.error}
          />
        )}
        <div className="mysr-form" />
      </div>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted">
        <MdLock aria-hidden="true" className="size-3.5 shrink-0" />
        {tr("Payments are processed by Moyasar.")}
      </p>
      <Button type="button" size="sm" variant="dark" className="mt-3 w-full" onClick={onBack} icon={<MdArrowBack aria-hidden="true" />}>
        {paymentStep.backLabel}
      </Button>
    </div>
  );
}
