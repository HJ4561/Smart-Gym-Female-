// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import ClientStatusPill from './ClientStatusPill';
// Import the texts.
import { nutritionClientsText } from '../../data/nutritionPortal/clients';

// Panel with the plans of a client; each plan has an Adjust button that opens the plan dialog.
export default function ClientPlansPanel({ plans, onAdjust }) {
  // Read the texts of the panel.
  const { title, empty, adjustLabel, adjustIcon: AdjustIcon, noName, targetsLine } = nutritionClientsText.detail.plans;

  // Render the heading and the list or the empty message.
  return (
    <PanelCard className="flex flex-col gap-2.5">
      <h2 className="text-sm font-extrabold">{title}</h2>
      {plans.length === 0 ? (
        <p className="text-[10.5px] text-muted sm:text-xs">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {plans.map((plan) => (
            <li key={plan.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {plan.name || noName}
                  <ClientStatusPill status={plan.status} />
                </p>
                <p className="text-muted">{targetsLine(plan)}</p>
              </div>
              <Button type="button" size="sm" onClick={() => onAdjust(plan)} icon={<AdjustIcon aria-hidden="true" className="size-4" />} aria-label={`${adjustLabel} ${plan.name || noName}`}>
                {adjustLabel}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
