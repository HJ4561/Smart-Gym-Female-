// Import React state.
import { useState } from 'react';
// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SmartImage from '../ui/SmartImage';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import texts and helpers.
import { adminTrainersText } from '../../data/admin/trainers';
import { formatMoney } from '../../utils/formatMoney';
import { formatSessionMoment } from '../../utils/formatSessionMoment';

// Shared look of the small round and pill buttons of a card.
const editClass = 'rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';
const iconButtonClass = 'grid size-7 place-items-center rounded-full text-sm transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// Photo of a trainer; the initials stand in when there is no photo or when the photo address fails to load.
function TrainerAvatar({ trainer }) {
  // True once the browser could not load the photo.
  const [failed, setFailed] = useState(false);
  if (!trainer.photoUrl || failed) return <InitialsBadge name={trainer.fullName} className="size-11 rounded-xl text-xs" />;
  // The capture handler also sees the error of the image inside.
  return (
    <span onErrorCapture={() => setFailed(true)} className="block size-11 shrink-0 overflow-hidden rounded-xl bg-gold-soft">
      <SmartImage src={trainer.photoUrl} alt={trainer.fullName} width={44} height={44} className="size-full object-cover" />
    </span>
  );
}

// Specialty pills; the first ones are shown and "+n" stands for the rest.
function Specialties({ trainer }) {
  // Read how many pills fit.
  const { maxSpecialties } = adminTrainersText.table;
  if (trainer.specialties.length === 0) return null;
  const shown = trainer.specialties.slice(0, maxSpecialties);
  const rest = trainer.specialties.length - shown.length;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {shown.map((item) => (
        <StatusPill key={item} tone="neutral" className="normal-case tracking-normal">
          {item}
        </StatusPill>
      ))}
      {rest > 0 && <span title={trainer.specialties.slice(maxSpecialties).join(', ')} className="text-[10px] font-semibold text-muted">+{rest}</span>}
    </div>
  );
}

// Rate, number of courses and number of upcoming sessions; a figure the backend did not send shows a dash.
function TrainerFigures({ trainer }) {
  // Read the labels and the format of the rate.
  const { rateLabel, coursesLabel, upcomingLabel, unknownValue, currency, rateSuffix } = adminTrainersText.table;
  const rate = trainer.hourlyRate === null ? unknownValue : `${currency} ${formatMoney(trainer.hourlyRate)}${rateSuffix.replace(' ', '')}`;
  const figures = [
    { label: rateLabel, value: rate },
    { label: coursesLabel, value: trainer.courseCount ?? unknownValue },
    { label: upcomingLabel, value: trainer.upcomingSessions ?? unknownValue },
  ];
  return (
    <dl className="grid grid-cols-3 gap-2 border-t border-gold-soft/70 pt-2">
      {figures.map((figure) => (
        <div key={figure.label} className="min-w-0">
          <dt className="text-[9.5px] font-semibold uppercase tracking-wide text-muted">{figure.label}</dt>
          <dd className="mt-0.5 break-words text-[11px] font-extrabold">{figure.value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Rating with the number of reviews, or a note while nobody has reviewed the trainer.
function TrainerRating({ trainer }) {
  // Read the texts and the star icon.
  const { ratingIcon: StarIcon, reviewsLabel, noReviews } = adminTrainersText.table;
  const hasRating = trainer.rating !== null && trainer.rating > 0;
  if (!hasRating) return <p className="text-[10.5px] text-muted">{noReviews}</p>;
  return (
    <p className="flex items-center gap-1 text-[10.5px] text-muted">
      <StarIcon aria-hidden="true" className="size-3.5 text-gold" />
      <span className="font-bold text-charcoal">{trainer.rating.toFixed(1)}</span>
      {trainer.reviewCount !== null && <span>· {reviewsLabel(trainer.reviewCount)}</span>}
    </p>
  );
}

// Status pills of a trainer: hidden, verified or unverified, whether new clients are accepted and whether the coach portal is open, with the last sign-in under them.
function TrainerStatus({ trainer }) {
  // Read the pill definitions.
  const { statuses, table } = adminTrainersText;
  const portal = trainer.canSignIn ? statuses.portalOpen : statuses.portalNotSet;
  const lastSignIn = formatSessionMoment(trainer.lastLogin);
  const verification = trainer.verified ? statuses.verified : statuses.unverified;
  const availability = trainer.accepting ? statuses.taking : statuses.notTaking;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {!trainer.active && <StatusPill tone={statuses.hidden.tone}>{statuses.hidden.label}</StatusPill>}
      <StatusPill tone={verification.tone}>{verification.label}</StatusPill>
      <StatusPill tone={availability.tone}>{availability.label}</StatusPill>
      <StatusPill tone={portal.tone}>{portal.label}</StatusPill>
      {lastSignIn && <span className="w-full text-[10px] text-muted">{table.lastSignIn(lastSignIn)}</span>}
    </div>
  );
}

// Edit, verify or unverify, coach portal access and hide or show buttons of a trainer.
function TrainerActions({ trainer, busy, onEdit, onToggleVerified, onPortal, onShow, onHide }) {
  // Read the labels and icons of the actions.
  const { editLabel, verifyLabel, unverifyLabel, portalLabel, portalResetLabel, hideLabel, showLabel, hideIcon: HideIcon, showIcon: ShowIcon } = adminTrainersText.table;
  const verifyText = trainer.verified ? unverifyLabel : verifyLabel;
  const portalText = trainer.canSignIn ? portalResetLabel : portalLabel;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button type="button" disabled={busy} onClick={() => onEdit(trainer)} aria-label={`${editLabel} ${trainer.fullName}`} className={editClass}>
        {editLabel}
      </button>
      <button type="button" disabled={busy} onClick={() => onToggleVerified(trainer)} aria-label={`${verifyText} ${trainer.fullName}`} className={editClass}>
        {verifyText}
      </button>
      <button type="button" disabled={busy} onClick={() => onPortal(trainer)} aria-label={`${portalText} ${trainer.fullName}`} className={editClass}>
        {portalText}
      </button>
      {trainer.active ? (
        <button type="button" disabled={busy} onClick={() => onHide(trainer)} aria-label={`${hideLabel}: ${trainer.fullName}`} title={hideLabel} className={`${iconButtonClass} ml-auto`}>
          <HideIcon aria-hidden="true" />
        </button>
      ) : (
        <button type="button" disabled={busy} onClick={() => onShow(trainer)} aria-label={`${showLabel}: ${trainer.fullName}`} title={showLabel} className={`${iconButtonClass} ml-auto`}>
          <ShowIcon aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// One trainer as a card: photo, name, title and email, specialties, figures, rating, status pills, the actions and the open hide question ("confirmSlot").
export default function TrainerCard({ trainer, busy, onEdit, onToggleVerified, onPortal, onShow, onHide, confirmSlot }) {
  // Read the badge icon of a verified trainer.
  const { verifiedIcon: VerifiedIcon } = adminTrainersText.table;
  return (
    <li className="flex min-w-0 flex-col gap-2.5 rounded-2xl bg-white p-3 shadow-card transition-shadow duration-200 hover:shadow-card-hover">
      <div className="flex items-start gap-2.5">
        <TrainerAvatar trainer={trainer} />
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-1 text-xs font-extrabold leading-tight">
            <span className="min-w-0 break-words">{trainer.fullName}</span>
            {trainer.verified && <VerifiedIcon aria-hidden="true" className="size-4 shrink-0 text-gold" />}
          </h3>
          {trainer.title && <p className="text-[10.5px] text-muted">{trainer.title}</p>}
          <p className="break-all text-[10px] text-muted">{trainer.email}</p>
        </div>
      </div>
      <Specialties trainer={trainer} />
      <TrainerFigures trainer={trainer} />
      <TrainerRating trainer={trainer} />
      <TrainerStatus trainer={trainer} />
      <div className="mt-auto">
        <TrainerActions trainer={trainer} busy={busy} onEdit={onEdit} onToggleVerified={onToggleVerified} onPortal={onPortal} onShow={onShow} onHide={onHide} />
      </div>
      {confirmSlot}
    </li>
  );
}
