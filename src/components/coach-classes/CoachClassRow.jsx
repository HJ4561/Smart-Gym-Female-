// Import shared pieces.
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
import CoachClassDates from './CoachClassDates';
import CoachClassPostItem from './CoachClassPostItem';
import CoachRosterList from './CoachRosterList';
// Import texts and helpers.
import { coachClassesText } from '../../data/coach/classes';
import { adminClassesText } from '../../data/admin/classes';
import { formatAdminPrice } from '../../utils/buildAdminClassModel';
import { formatClassDay } from '../../utils/buildCoachClassModel';
import { cn } from '../../utils/cn';

// One class of the coach as an accordion row: name, day and time, room, the next or last date, the paid and paused pills and the booked places.
// The open row shows the send button, the dates with their posts, the posts for every week and the roster.
export default function CoachClassRow({ model, scope, open, onToggle, remove, onSend }) {
  // Read the texts and the icons of the row.
  const { row, panel } = coachClassesText;
  const { expandIcon: ExpandIcon } = row;
  const SendIcon = panel.sendIcon;
  const { item, dates, posts } = model;
  const day = adminClassesText.schedule.weekdaysLong[item.dayOfWeek] ?? '';
  const booked = item.booked ?? model.booked.length;
  const panelId = `coach-class-${item.id}-panel`;
  const price = item.isPaid ? formatAdminPrice(item.pricePerSession) : '';
  const lead = dates[0];
  const leadText = lead ? (scope === 'past' ? row.lastDate : row.nextDate)(formatClassDay(lead.date)) : row.noDate[scope];

  // Render the heading button and, when the row is open, its panel.
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle} className="flex w-full items-center gap-2 text-left">
        <span className="block min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            <span>{item.name}</span>
            {item.isPaid && <StatusPill tone="success">{row.paidLabel}</StatusPill>}
            {item.paused && <StatusPill tone="muted">{row.pausedLabel}</StatusPill>}
          </span>
          <span className="block text-muted">{[row.time(day, item.startTime, item.endTime), item.location].filter(Boolean).join(' · ')}</span>
          <span className="block font-semibold text-gold-dark">{leadText}</span>
        </span>
        <span className="flex shrink-0 flex-col items-end text-right">
          <span className="font-bold">{row.booked(booked, item.capacity)}</span>
          {price && <span className="font-semibold text-gold-dark">{row.price(price)}</span>}
        </span>
        <ExpandIcon aria-hidden="true" className={cn('size-5 shrink-0 text-gold-dark transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div id={panelId} className="flex flex-col gap-3 border-t border-gold-soft/70 pt-2.5">
          <Button type="button" size="sm" className="w-full sm:w-auto sm:self-start" onClick={() => onSend(item.id, '')}>
            <SendIcon aria-hidden="true" className="mr-1.5 size-4" />
            {panel.sendLabel}
          </Button>
          <div className="grid gap-3 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2.5">
              <section aria-label={panel.everyWeekTitle} className="flex flex-col gap-1.5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{panel.everyWeekTitle}</h4>
                {posts.length === 0 ? (
                  <p className="rounded-xl bg-white p-3 text-center text-[11px] text-muted">{panel.noPosts}</p>
                ) : (
                  <ul className="flex flex-col gap-1">
                    {posts.map((post) => (
                      <CoachClassPostItem key={post.id} classId={item.id} post={post} remove={remove} />
                    ))}
                  </ul>
                )}
              </section>
              <section aria-label={panel.datesTitles[scope]} className="flex flex-col gap-1.5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{panel.datesTitles[scope]}</h4>
                <CoachClassDates model={model} scope={scope} remove={remove} onSend={onSend} />
              </section>
            </div>
            <CoachRosterList model={model} />
          </div>
        </div>
      )}
    </li>
  );
}
