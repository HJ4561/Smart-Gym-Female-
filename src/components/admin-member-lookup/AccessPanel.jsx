// Import shared pieces.
import SessionTimer from './SessionTimer';
import FirstVisitCheck from './FirstVisitCheck';
// Import texts and helpers.
import { adminMemberLookupText } from '../../data/admin/memberLookup';
import { getDaysUntil, getTimeRemaining } from '../../utils/buildLookupModel';
import { formatCalendarDate, formatTimeRemaining } from '../../utils/formatTimeRemaining';
import { cn } from '../../utils/cn';

// Colours of the access banner for every tone.
const bannerTones = {
  success: { surface: 'bg-emerald-50', icon: 'bg-emerald-500 text-white' },
  warning: { surface: 'bg-amber-50', icon: 'bg-amber-500 text-white' },
  danger: { surface: 'bg-red-50', icon: 'bg-red-500 text-white' },
  neutral: { surface: 'bg-alabaster', icon: 'bg-charcoal text-gold' },
};

// Small tile with a label, a value and an optional caption.
function FigureTile({ label, value, caption }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-alabaster p-2.5">
      <p className="text-[9px] font-bold uppercase tracking-wider text-muted">{label}</p>
      <p className="truncate text-sm font-extrabold leading-tight sm:text-base">{value}</p>
      {caption && <p className="truncate text-[10px] text-muted">{caption}</p>}
    </div>
  );
}

// Right half of the result: the access decision, the check-in card and the tiles with the plan, the expiry and the pass id.
export default function AccessPanel({ model, state, lookup }) {
  // Read the texts of the panel.
  const { access, figures, profile } = adminMemberLookupText;
  const current = access[state];
  const tone = bannerTones[current.tone];
  const { icon: StateIcon } = current;
  const { membership } = model;
  // The expiring banner names the days that are left.
  const detail = state === 'expiring' ? current.detail(getDaysUntil(membership?.expiryDate)) : current.detail();
  const expiry = membership?.expiryDate ? formatCalendarDate(membership.expiryDate) : profile.missing;
  const timeLeft = membership?.expiryDate ? formatTimeRemaining(getTimeRemaining(membership.expiryDate), state === 'expired' ? 'expired' : 'active') : '';

  // Render the banner, the check-in card and the tiles.
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* Access decision; entry is granted exactly when the backend says the membership is valid. */}
      <div role="status" className={cn('flex items-start gap-3 rounded-xl p-3', tone.surface)}>
        <span aria-hidden="true" className={cn('grid size-9 shrink-0 place-items-center rounded-full text-xl', tone.icon)}>
          <StateIcon />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase leading-tight tracking-wide">{current.title}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{detail}</p>
        </div>
      </div>

      {/* On the first visit the identity checks come before the check-in. */}
      {current.granted && lookup.firstVisit.required && <FirstVisitCheck firstVisit={lookup.firstVisit} disabled={lookup.busy !== ''} />}

      <SessionTimer granted={current.granted} locked={lookup.firstVisit.required && !lookup.firstVisit.ready} checkIn={lookup.checkIn} ended={lookup.ended} busy={lookup.busy} onCheckIn={lookup.startCheckIn} onCheckOut={lookup.endCheckIn} />

      {/* Figures of the membership. */}
      <section aria-label={figures.label} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <FigureTile label={figures.plan.label} value={membership?.planName || profile.noPlan} />
        <FigureTile label={figures.expires.label} value={expiry} caption={timeLeft} />
        <FigureTile label={figures.pass.label} value={membership?.passId || '-'} />
      </section>
    </div>
  );
}
