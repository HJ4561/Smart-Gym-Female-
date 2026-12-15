// Import icons.
import { MdCheckCircle } from 'react-icons/md';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import PanelCard from '../member-shared/PanelCard';
import MoyasarEmbed from './MoyasarEmbed';
import InvoiceToSelect from './InvoiceToSelect';
// Import texts and helpers.
import { paymentsText } from '../../data/member/payments';
import { getPurposeLink, getPurposeText } from '../../utils/buildPaymentsModel';
import { formatPrice } from '../../utils/formatPrice';
import { cn } from '../../utils/cn';

// Shared look of the two large payment choices.
const choiceClass = 'flex w-full items-center gap-2.5 rounded-2xl bg-alabaster p-3 text-left transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-60';

// Full-width panel that walks the member through one payment: review, choose how to pay, the card form and the result.
// It shows the state of useCheckout; every action is passed in by the page.
// lockerEnabled says whether locker credit is open; while it is not, the panel offers the card only and never mentions locker credit.
// companies lists the active companies that can receive a tax invoice (empty when company invoices are not available), company is the chosen one and onCompanyChange changes it.
export default function CheckoutPanel({ phase, target, payable, intent, errorMessage, balance, lockerEnabled = false, companies = [], company = null, onCompanyChange, onPayCard, onPayLocker, onClose }) {
  // Read the texts and icons of the panel.
  const { eyebrow, title, loadingLabel, reviewLabel, amountLabel, chooseTitle, lockerLabel, lockerIcon: LockerIcon, lockerShort, cardLabel, cardIcon: CardIcon, cardShort, processingLabel, unknownAmount, lockerUnavailable, lockerUnknownPrice, topUpCardOnly, cancelLabel, doneLabel, successTitle, successText } = paymentsText.checkout;
  const { currency } = paymentsText;
  // The choices are shown while the member decides, while a request runs and after a failed attempt.
  const choosing = phase === 'review' || phase === 'creating' || phase === 'error';
  const creating = phase === 'creating';
  // Whether a price is known before anything is charged.
  const amountKnown = typeof payable?.amount === 'number';
  const isTopUp = target?.purpose === 'locker_topup';
  // Locker credit is offered only while it is open, for something that is not a top-up, has a known price and fits into the balance.
  const lockerAllowed = lockerEnabled && !isTopUp && amountKnown && payable.amount > 0 && balance >= payable.amount;
  // Reason why the locker option is missing; it is shown instead of the button.
  const lockerReason = isTopUp ? topUpCardOnly : !amountKnown ? lockerUnknownPrice : lockerUnavailable;
  // Where the member continues after a successful payment.
  const purposeText = getPurposeText(intent?.purpose || target?.purpose);
  const PurposeIcon = purposeText.icon;

  // Render the panel above the two columns of the page.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard aria-label={title} className="flex flex-col gap-3 border-t-4 border-gold">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
        </div>

        {/* What is being paid and, when it is known, how much. */}
        {payable ? (
          <div className="rounded-2xl bg-gold-soft px-4 py-3">
            <p className="text-[11px] font-semibold text-charcoal/70">{reviewLabel}</p>
            <p className="text-sm font-extrabold">{payable.title}</p>
            <p className="mt-1 text-xs font-bold">
              {amountLabel}:{' '}
              {amountKnown ? (
                <span className="text-lg font-extrabold">
                  {currency} {formatPrice(payable.amount)}
                </span>
              ) : (
                <span className="font-semibold text-charcoal/70">{unknownAmount}</span>
              )}
            </p>
            {/* An estimated price says that the exact amount is confirmed when the member pays. */}
            {payable.payable && payable.note && <p className="mt-1 text-[11px] text-charcoal/70">{payable.note}</p>}
          </div>
        ) : (
          <p className="flex items-center justify-center gap-2 rounded-2xl bg-alabaster p-4 text-xs text-muted">
            <Spinner className="size-4 text-gold" />
            {loadingLabel}
          </p>
        )}

        {/* An item that cannot be paid shows its explanation and no pay buttons. */}
        {choosing && payable && !payable.payable && <p className="rounded-xl bg-alabaster p-2.5 text-[11px] font-semibold text-muted">{payable.note}</p>}

        {/* Failure message of the backend, for example "not enough credit". */}
        {errorMessage && (
          <p role="alert" className="rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
            {errorMessage}
          </p>
        )}

        {/* The choice of a personal invoice or a company tax invoice; it exists only when the member has an active company. */}
        {choosing && payable?.payable && <InvoiceToSelect companies={companies} company={company} disabled={creating} onChange={onCompanyChange} />}

        {/* The ways to pay. */}
        {choosing && payable?.payable && (
          <div className="flex flex-col gap-2">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{chooseTitle}</p>
            <div className={cn('grid gap-2', lockerEnabled && 'sm:grid-cols-2')}>
              {!lockerEnabled ? null : lockerAllowed ? (
                <button type="button" disabled={creating} onClick={onPayLocker} className={choiceClass}>
                  <LockerIcon aria-hidden="true" className="size-5 shrink-0 text-gold-dark" />
                  <span className="flex flex-col">
                    <span className="text-xs font-extrabold">{`${lockerLabel} ${currency} ${formatPrice(payable.amount)}`}</span>
                    <span className="text-[10px] text-muted">
                      {lockerShort} {currency} {formatPrice(balance)}
                    </span>
                  </span>
                </button>
              ) : (
                <p className="rounded-2xl bg-alabaster p-3 text-[11px] text-muted">{lockerReason}</p>
              )}
              <button type="button" disabled={creating} onClick={onPayCard} className={choiceClass}>
                <CardIcon aria-hidden="true" className="size-5 shrink-0 text-gold-dark" />
                <span className="flex flex-col">
                  <span className="text-xs font-extrabold">{cardLabel}</span>
                  <span className="text-[10px] text-muted">{cardShort}</span>
                </span>
              </button>
            </div>
            {creating && (
              <p role="status" className="flex items-center gap-2 text-[11px] text-muted">
                <Spinner className="size-3.5 text-gold" />
                {processingLabel}
              </p>
            )}
          </div>
        )}

        {/* Secure card form; the payment block of the backend reaches Moyasar unchanged. */}
        {phase === 'form' && intent?.payment && <MoyasarEmbed payment={intent.payment} intentId={intent.id} />}

        {/* Result of a payment that finished at once, such as one made from locker credit. */}
        {phase === 'paid' && (
          <div role="status" className="flex flex-col items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-center">
            <MdCheckCircle aria-hidden="true" className="size-8 text-emerald-600" />
            <p className="text-sm font-extrabold text-emerald-800">{successTitle}</p>
            <p className="text-[11px] text-muted">{successText}</p>
            <Button to={getPurposeLink(intent?.purpose || target?.purpose, intent?.courseId ?? target?.id, target?.machine)} size="sm" variant="dark" icon={<PurposeIcon aria-hidden="true" />}>
              {purposeText.action}
            </Button>
          </div>
        )}

        {/* Cancel closes the panel before a card is submitted; Done closes it after a result. */}
        <div className={cn('flex', phase === 'paid' ? 'justify-center' : 'justify-end')}>
          <Button type="button" size="sm" variant={phase === 'paid' ? 'primary' : 'soft'} disabled={creating} onClick={onClose}>
            {phase === 'paid' ? doneLabel : cancelLabel}
          </Button>
        </div>
      </PanelCard>
    </Reveal>
  );
}
