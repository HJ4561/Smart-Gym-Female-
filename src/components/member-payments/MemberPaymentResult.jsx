// Import React helpers.
import { useEffect, useRef } from 'react';
// Import icons.
import { MdCheckCircle, MdErrorOutline, MdHourglassTop } from 'react-icons/md';
// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
// Import constants, texts and helpers.
import { MEMBER_ROUTES } from '../../constants/routes';
import { syncMemberProfile } from '../../hooks/useMemberProfileSync';
import { paymentsText } from '../../data/member/payments';
import { getPurposeLink, getPurposeText } from '../../utils/buildPaymentsModel';
import { formatPrice } from '../../utils/formatPrice';
import { cn } from '../../utils/cn';

// Read the texts of the result card.
const { paymentResult } = paymentsText;

// Visual settings of every phase: the content block, an icon and the colours of the icon badge.
const PHASES = {
  verifying: { content: paymentResult.verifying, badge: 'bg-gold-soft text-charcoal' },
  pending: { content: paymentResult.pending, badge: 'bg-gold-soft text-charcoal' },
  timeout: { content: paymentResult.timeout, badge: 'bg-gold-soft text-charcoal', Icon: MdHourglassTop },
  review: { content: paymentResult.review, badge: 'bg-gold-soft text-charcoal', Icon: MdHourglassTop },
  paid: { content: paymentResult.paid, badge: 'bg-emerald-100 text-emerald-700', Icon: MdCheckCircle },
  failed: { content: paymentResult.failed, badge: 'bg-red-100 text-red-700', Icon: MdErrorOutline },
  unreachable: { content: paymentResult.unreachable, badge: 'bg-red-100 text-red-700', Icon: MdErrorOutline },
  error: { content: paymentResult.error, badge: 'bg-red-100 text-red-700', Icon: MdErrorOutline },
  missing: { content: paymentResult.missing, badge: 'bg-gold-soft text-charcoal', Icon: MdErrorOutline },
};

// Result card of the payment result page; the paid phase is the green PAYMENT CONFIRMED screen.
export default function MemberPaymentResult({ phase, intent, error, onRetry, onCheckAgain }) {
  // Pick the settings of the current phase.
  const { content, badge, Icon } = PHASES[phase] ?? PHASES.error;
  const paid = phase === 'paid';
  // The backend explains why a payment failed; show it when there is a reason.
  const failureReason = phase === 'failed' ? intent?.failureReason : '';
  // A message from the backend for generic errors.
  const detail = phase === 'error' ? error?.detail : '';
  // Where the member continues after a successful payment.
  const purpose = intent?.purpose;
  const purposeText = getPurposeText(purpose);
  const PurposeIcon = purposeText.icon;
  // Remembers that the membership was refreshed, so a paid result refreshes it once.
  const syncedRef = useRef(false);

  // After a verified paid payment, refresh the membership of the member once; a renewal or an add-on changes it.
  useEffect(() => {
    if (!paid || syncedRef.current) return;
    syncedRef.current = true;
    syncMemberProfile();
  }, [paid]);

  // Render the badge, the title, the text and the actions of the phase.
  return (
    <div role={paid ? 'status' : undefined} className={cn('mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl p-6 text-center shadow-card', paid ? 'bg-emerald-50' : 'bg-white')}>
      <span className={cn('grid size-14 place-items-center rounded-full', badge)}>{Icon ? <Icon aria-hidden="true" className="size-8" /> : <Spinner className="size-6" />}</span>
      <h2 className={cn('text-xl font-extrabold tracking-tight', paid && 'text-emerald-800')}>{content.title}</h2>
      <p className="text-xs leading-relaxed text-muted">{content.text}</p>

      {/* The paid card shows what was paid and how much. */}
      {paid && intent && (
        <div className="w-full rounded-2xl bg-white px-4 py-3 text-xs">
          {intent.description && <p className="font-semibold text-charcoal/70">{intent.description}</p>}
          <p className="mt-1 font-bold">
            {paymentResult.amountLabel}:{' '}
            <span className="text-lg font-extrabold">
              {intent.currency} {formatPrice(intent.amount)}
            </span>
          </p>
        </div>
      )}
      {failureReason && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{failureReason}</p>}
      {detail && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{detail}</p>}

      {/* Actions depend on the phase. */}
      <div className="mt-1 flex w-full flex-col gap-2">
        {phase === 'timeout' && (
          <Button type="button" size="sm" onClick={onCheckAgain}>
            {paymentResult.timeout.action}
          </Button>
        )}
        {phase === 'unreachable' && (
          <Button type="button" size="sm" onClick={onRetry}>
            {paymentResult.unreachable.action}
          </Button>
        )}
        {paid && (
          <Button to={getPurposeLink(purpose, intent?.courseId)} size="sm" variant="dark" icon={<PurposeIcon aria-hidden="true" />}>
            {purposeText.action}
          </Button>
        )}
        {/* Every card that is not the paid card leads back to the payments page. */}
        {!paid && (
          <Button to={MEMBER_ROUTES.PAYMENTS} size="sm" variant={phase === 'timeout' || phase === 'unreachable' ? 'soft' : 'primary'}>
            {paymentResult.backLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
