// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatusPill from '../member-shared/StatusPill';
import Modal from '../ui/Modal';
import PlanForm from './PlanForm';
// Import texts and helpers.
import { adminPlansText } from '../../data/admin/plans';
import { formatMoney } from '../../utils/formatMoney';
import { savedMonths } from '../../utils/planDraft';
import { cn } from '../../utils/cn';

// Prices of a plan: the monthly price in large type and the yearly price with the months that it saves.
function PriceBlock({ plan }) {
  const { currency, perMonth, perYear, saveMonthsPrefix, saveMonthsSuffix } = adminPlansText.card;
  const saved = savedMonths(plan.monthly, plan.yearly);
  return (
    <div className="rounded-2xl bg-alabaster p-3">
      <p className="flex items-baseline gap-1.5">
        <span className="text-xs font-bold text-muted">{currency}</span>
        <span className="text-3xl font-extrabold leading-none">{formatMoney(plan.monthly)}</span>
        <span className="text-xs text-muted">{perMonth}</span>
      </p>
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-muted">
        <span>
          {currency} {formatMoney(plan.yearly)} {perYear}
        </span>
        {saved > 0 && (
          <span className="rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-charcoal">
            {saveMonthsPrefix} {saved} {saveMonthsSuffix}
          </span>
        )}
      </p>
    </div>
  );
}

// Card of one membership plan: name, code, description, prices, facts, features and the buttons to edit and to hide or show the plan.
export default function PlanCard({ plan, index, editing, busy, fieldErrors, deleteError, onEdit, onCancel, onSave, onDelete, onToggleVisible }) {
  // Read the texts and icons of the card.
  const { card } = adminPlansText;
  const { featuresIcon: FeaturesIcon, unlimitedIcon: UnlimitedIcon, signupsIcon: SignupsIcon, featureIcon: FeatureIcon, editIcon: EditIcon, hideIcon: HideIcon, showIcon: ShowIcon, videoIcon: VideoIcon } = card;
  // Label of the machine guide videos that the plan includes; an unknown level shows as it is stored.
  const videoLabel = adminPlansText.videoAccess.options.find((option) => option.value === plan.videoAccess)?.label ?? plan.videoAccess;
  const limitText = plan.sessionLimitMinutes ? `${plan.sessionLimitMinutes} ${card.limitSuffix}` : card.noLimit;

  // Render the card; a hidden plan looks slightly faded.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={index * 0.08} className="h-full">
      <article aria-label={plan.name} className={cn('relative flex h-full flex-col gap-3 rounded-3xl bg-white p-4 shadow-card', !plan.visible && 'opacity-80')}>
        <header className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold leading-tight">{plan.name}</h2>
            <p className="mt-1 inline-block rounded-md bg-alabaster px-2 py-0.5 font-mono text-[10px] font-bold">
              {card.codePrefix} {plan.code}
            </p>
          </div>
          <StatusPill tone={plan.visible ? 'success' : 'muted'}>{plan.visible ? card.onWebsite : card.hidden}</StatusPill>
        </header>

        <>
            {plan.description && <p className="text-[11px] leading-relaxed text-muted">{plan.description}</p>}
            <PriceBlock plan={plan} />
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1">
                <FeaturesIcon aria-hidden="true" className="size-4 text-gold-dark" />
                {plan.features.length} {card.featuresSuffix}
              </span>
              <span className="inline-flex items-center gap-1">
                <UnlimitedIcon aria-hidden="true" className="size-4 text-gold-dark" />
                {limitText}
              </span>
              <span className="inline-flex items-center gap-1">
                <VideoIcon aria-hidden="true" className="size-4 text-gold-dark" />
                {videoLabel}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-charcoal">
                <SignupsIcon aria-hidden="true" className="size-4 text-gold-dark" />
                {plan.signups} {card.signupsSuffix}
              </span>
            </p>
            <ul className="flex flex-1 flex-col gap-2">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-xs font-semibold leading-snug">
                  <FeatureIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-1">
              <button type="button" disabled={busy} onClick={() => onEdit(plan.id)} aria-label={`${card.editLabel}: ${plan.name}`} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-alabaster px-4 py-2.5 text-xs font-bold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50">
                <EditIcon aria-hidden="true" className="size-4" />
                {card.editLabel}
              </button>
              <button type="button" disabled={busy} onClick={() => onToggleVisible(plan)} aria-label={`${plan.visible ? card.hideLabel : card.showLabel}: ${plan.name}`} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold shadow-card transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50">
                {plan.visible ? <HideIcon aria-hidden="true" className="size-4" /> : <ShowIcon aria-hidden="true" className="size-4" />}
                {plan.visible ? card.hideLabel : card.showLabel}
              </button>
            </div>
        </>
      </article>
      {editing && (
        <Modal title={adminPlansText.form.editTitle} description={plan.name} onClose={onCancel} locked={busy}>
          <PlanForm plan={plan} saving={busy} fieldErrors={fieldErrors} deleteError={deleteError} onSubmit={(values) => onSave(plan, values)} onDelete={() => onDelete(plan)} onCancel={onCancel} />
        </Modal>
      )}
    </Reveal>
  );
}
