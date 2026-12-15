// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import SmartImage from '../ui/SmartImage';
import InitialsBadge from '../admin-shared/InitialsBadge';
import DayColumn from './DayColumn';
import HoursEditor from './HoursEditor';
// Import texts and helpers.
import { adminTrainerHoursText } from '../../data/admin/trainerHours';
import { getWeekHours } from '../../utils/buildWeekWindows';
import { formatMoney } from '../../utils/formatMoney';

// Round photo of a trainer; the initials stand in when there is no photo or when the photo address fails to load.
function TrainerPhoto({ trainer }) {
  // True once the browser could not load the photo.
  const [failed, setFailed] = useState(false);
  if (!trainer.photoUrl || failed) return <InitialsBadge name={trainer.name} className="size-11 text-sm" />;
  // The capture handler also sees the error of the image inside.
  return (
    <span onErrorCapture={() => setFailed(true)} className="block size-11 shrink-0 overflow-hidden rounded-full bg-gold-soft">
      <SmartImage src={trainer.photoUrl} alt={trainer.name} width={44} height={44} className="size-full object-cover" />
    </span>
  );
}

// Compact card of one trainer: name, pills, the rate, the weekly hours, the edit button, the seven day chips and the hours editor while it is open.
export default function TrainerHoursCard({ trainer, index, editing, saving, saveError, saveFieldErrors, onEdit, onCancel, onSave }) {
  // Read the texts and icons of the card.
  const { card, days } = adminTrainerHoursText;
  const { editIcon: EditIcon } = card;

  // Render the card; the cards rise into place one after another.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={Math.min(index, 3) * 0.08}>
      <PanelCard className="flex flex-col gap-2.5 p-3 sm:p-3.5 print:break-inside-avoid">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <TrainerPhoto trainer={trainer} />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold sm:text-base">
                {trainer.name}
                {trainer.title && <span className="ml-1.5 text-[11px] font-medium text-muted sm:text-xs">{trainer.title}</span>}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1">
                <StatusPill tone={trainer.accepting ? 'success' : 'warning'}>{trainer.accepting ? card.takingLabel : card.notTakingLabel}</StatusPill>
                <StatusPill tone={trainer.offers1on1 ? 'success' : 'muted'}>{trainer.offers1on1 ? card.oneOnOneOn : card.oneOnOneOff}</StatusPill>
                <StatusPill tone="neutral">
                  {trainer.upcomingSessions} {card.upcomingSuffix}
                </StatusPill>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right text-xs">
              {trainer.hourlyRate !== null && (
                <p>
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-gold-dark">{card.rateLabel}</span>
                  <span className="font-extrabold">
                    {card.currency} {formatMoney(trainer.hourlyRate)} {card.rateUnit}
                  </span>
                </p>
              )}
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">
                {card.weeklyPrefix} {getWeekHours(trainer)} {card.hoursSuffix}
              </p>
            </div>
            <button type="button" onClick={() => onEdit(trainer)} aria-label={`${card.editLabel}: ${trainer.name}`} className="inline-flex shrink-0 items-center gap-1 rounded-full bg-alabaster px-3 py-1.5 text-[11px] font-semibold transition-colors hover:bg-gold-soft print:hidden">
              <EditIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
              {card.editLabel}
            </button>
          </div>
        </div>

        {/* Seven small day chips: four per row on phones, all seven in one row from tablets upward. */}
        <ul className="grid grid-cols-4 gap-1 sm:grid-cols-7">
          {trainer.week.map((day, dayIndex) => (
            <DayColumn key={days[dayIndex].short} heading={days[dayIndex].short} day={day} />
          ))}
        </ul>

        {editing && <HoursEditor trainer={trainer} busy={saving} error={saveError} fieldErrors={saveFieldErrors} onSave={onSave} onCancel={onCancel} />}
      </PanelCard>
    </Reveal>
  );
}
