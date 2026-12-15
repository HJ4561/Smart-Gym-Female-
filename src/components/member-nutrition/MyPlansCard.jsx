// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { nutritionText } from '../../data/member/nutrition';
import { formatMoney } from '../../utils/formatMoney';

// Compact list of every plan of the member: specialist, goal, status and price.
// It renders nothing unless the member has more than one plan; with a single plan the plan card already tells everything.
export default function MyPlansCard({ plans }) {
  // Read the texts and the icon of the card.
  const { title, eyebrow, icon: Icon, statusLabels, priceLabel } = nutritionText.myPlans;
  if (!Array.isArray(plans) || plans.length < 2) return null;

  // Render the heading and one row per plan.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard as="section" aria-label={title} className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-lg text-gold-dark">
            <Icon />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold">{title}</h2>
          </div>
        </div>
        <ul className="flex flex-col gap-1.5">
          {plans.map((plan) => (
            <li key={plan.id} className="flex items-center justify-between gap-2 rounded-xl bg-alabaster p-2.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold">{plan.nutritionistName || plan.name}</p>
                <p className="text-[11px] text-muted">{plan.goalLabel}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <StatusPill tone={plan.awaitingPayment ? 'warning' : plan.status === 'active' ? 'success' : 'neutral'} className="normal-case tracking-normal">
                  {statusLabels[plan.status] ?? plan.status}
                </StatusPill>
                {plan.price !== null && <p className="text-[11px] font-bold">{priceLabel(formatMoney(plan.price))}</p>}
              </div>
            </li>
          ))}
        </ul>
      </PanelCard>
    </Reveal>
  );
}
