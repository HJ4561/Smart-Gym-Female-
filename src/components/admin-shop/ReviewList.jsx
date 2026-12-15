// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import InitialsBadge from '../admin-shared/InitialsBadge';
import RefundForm from './RefundForm';
// Import texts and helpers.
import { adminShopOrdersText } from '../../data/admin/shopOrders';
import { adminShopProductsText } from '../../data/admin/shopProducts';
import { formatMoney } from '../../utils/formatMoney';
import { formatSessionMoment } from '../../utils/formatSessionTime';

// Payments that were taken but not delivered: a note, then one card per payment with its refund button and refund form.
export default function ReviewList({ shop }) {
  // Read the texts of the list.
  const { review } = adminShopOrdersText;
  const { currency } = adminShopProductsText;
  const { icon: NoteIcon } = review;

  // Render the note and the list, or the empty message.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <p className="flex items-start gap-2 rounded-xl bg-gold-soft/60 px-3 py-2 text-[11px] font-medium">
          <NoteIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
          {review.note}
        </p>
        {shop.reviewItems.length === 0 ? (
          <p className="p-6 text-center text-[11px] text-muted sm:text-xs">{review.emptyMessage}</p>
        ) : (
          <ul aria-label={review.listLabel} className="flex flex-col gap-1.5">
            {shop.reviewItems.map((item) => (
              <li key={item.id} className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <InitialsBadge name={item.memberName} />
                    <div className="min-w-0">
                      <p className="text-xs font-bold">{item.memberName}</p>
                      <p className="break-all text-muted">{item.memberEmail}</p>
                    </div>
                  </div>
                  <p className="shrink-0 text-xs font-extrabold">
                    {currency} {formatMoney(item.amount)}
                  </p>
                </div>
                <p>{item.description}</p>
                <p className="text-muted">
                  {item.purpose}
                  {item.method && ` · ${item.method}`}
                  {item.paidAt && ` · ${review.paidAt(formatSessionMoment(item.paidAt))}`}
                </p>
                {item.failureReason && <p className="font-medium text-red-700">{review.failure(item.failureReason)}</p>}
                {shop.reviewFormId === item.id ? (
                  <RefundForm idPrefix={`review-${item.id}`} busy={shop.reviewBusy} error={shop.reviewError} onSubmit={(values) => shop.refundPayment(item, values)} onCancel={shop.closeReviewForm} />
                ) : (
                  <div className="flex justify-end">
                    <Button type="button" size="xs" onClick={() => shop.openReviewForm(item.id)}>
                      {review.refundLabel}
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
