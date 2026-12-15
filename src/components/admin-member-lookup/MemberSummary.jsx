// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import MemberAvatar from '../member-shared/MemberAvatar';
// Import texts and helpers.
import { adminMemberLookupText } from '../../data/admin/memberLookup';
import { formatCalendarDate, formatTimeRemaining } from '../../utils/formatTimeRemaining';
import { getTimeRemaining } from '../../utils/buildLookupModel';

// One detail of the member (email, phone, Iqama or join date) as an icon tile with a label and a value; an optional button sits on the right.
function DetailTile({ icon: Icon, label, value, children }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-base text-gold-dark">
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-bold uppercase tracking-wider text-muted">{label}</p>
        <p className="truncate text-[11px] font-bold">{value}</p>
      </div>
      {children}
    </div>
  );
}

// Left half of the result: the member, the contact details and the cycle of the membership.
export default function MemberSummary({ model, state, granted, canCopyIqama, onCopyIqama }) {
  // Read the texts and icons of the block.
  const { statuses, profile } = adminMemberLookupText;
  const { planIcon: PlanIcon, verifiedIcon: VerifiedIcon, email, phone, iqama, joined, cycle, missing } = profile;
  const { copyIcon: CopyIcon } = iqama;
  const { icon: CycleIcon } = cycle;
  const { member, membership, facilities } = model;
  const status = statuses[state];
  const expiryText = membership?.expiryDate ? formatCalendarDate(membership.expiryDate) : missing;

  // Render the headline, the detail tiles and the cycle card.
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* Photo with the access mark, the name and the pills. */}
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <MemberAvatar name={member.fullName} photoUrl={member.photoUrl} className="size-16 text-lg" />
          {granted && (
            <span title={profile.verifiedLabel} className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-emerald-500 text-xs text-white ring-2 ring-white">
              <VerifiedIcon aria-hidden="true" />
              <span className="sr-only">{profile.verifiedLabel}</span>
            </span>
          )}
        </div>
        <div className="min-w-0">
          <h2 className="break-words text-lg font-extrabold leading-tight sm:text-xl">{member.fullName}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
            {membership?.planName && (
              <StatusPill tone="neutral" icon={PlanIcon} className="normal-case tracking-normal">
                {membership.planName}
              </StatusPill>
            )}
          </div>
        </div>
      </div>

      {/* Contact details; the Iqama number can be copied only when it was typed for this lookup. */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl bg-alabaster p-3 sm:grid-cols-2">
        <DetailTile icon={email.icon} label={email.label} value={member.email || missing} />
        <DetailTile icon={phone.icon} label={phone.label} value={member.phone || missing} />
        <DetailTile icon={joined.icon} label={joined.label} value={membership?.startDate ? formatCalendarDate(membership.startDate) : missing} />
        {canCopyIqama && (
          <DetailTile icon={iqama.icon} label={iqama.label} value={iqama.copyLabel}>
            <button type="button" onClick={onCopyIqama} aria-label={iqama.copyLabel} title={iqama.copyLabel} className="grid size-6 shrink-0 place-items-center rounded-full text-sm text-muted transition-colors hover:bg-gold-soft hover:text-charcoal">
              <CopyIcon aria-hidden="true" />
            </button>
          </DetailTile>
        )}
      </div>

      {/* Cycle of the membership. */}
      <div className="flex flex-col gap-1 rounded-xl bg-alabaster p-3">
        <p className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{cycle.label}</p>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11px]">
          <p className="inline-flex items-center gap-1 font-bold">
            <CycleIcon aria-hidden="true" className="size-4 text-gold-dark" />
            {membership?.isFrozen && membership.frozenUntil ? `${cycle.frozenPrefix} ${formatCalendarDate(membership.frozenUntil)}` : `${cycle.expiresPrefix} ${expiryText}`}
          </p>
          {membership?.expiryDate && <p className="text-muted">{formatTimeRemaining(getTimeRemaining(membership.expiryDate), state === 'expired' ? 'expired' : 'active')}</p>}
        </div>
      </div>

      {/* Facilities of the member. */}
      {facilities.length > 0 && (
        <ul aria-label={profile.facilitiesLabel} className="flex flex-wrap gap-1.5">
          {facilities.map((name) => (
            <li key={name} className="rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-semibold">
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
