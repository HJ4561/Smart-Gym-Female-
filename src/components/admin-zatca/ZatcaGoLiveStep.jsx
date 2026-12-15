// Import the class merging helper and the texts.
import { adminZatcaText } from '../../data/admin/zatca';
import { cn } from '../../utils/cn';

// One step of the go-live list: a numbered badge and the title; the body is only shown while the step is current.
// A finished step shows a tick, a step that is still ahead is dimmed.
export default function ZatcaGoLiveStep({ number, title, current, done, children }) {
  // Read the icon of a finished step.
  const { doneIcon: DoneIcon } = adminZatcaText.setup.goLive;

  // Render the badge, the title and, for the current step, its content.
  return (
    <li aria-current={current ? 'step' : undefined} className={cn('flex flex-col gap-2.5 rounded-2xl border p-3 sm:p-3.5', current ? 'border-gold bg-white shadow-card' : 'border-transparent bg-alabaster/70')}>
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className={cn('grid size-7 shrink-0 place-items-center rounded-full text-xs font-extrabold', current ? 'bg-gold text-charcoal' : done ? 'bg-emerald-100 text-emerald-700' : 'bg-charcoal/10 text-charcoal/70')}>
          {done ? <DoneIcon className="size-4" /> : number}
        </span>
        <h3 className={cn('text-sm font-bold leading-snug sm:text-base', !current && !done && 'text-charcoal/70')}>{title}</h3>
      </div>
      {current && children && <div className="flex flex-col gap-2.5 sm:pl-9">{children}</div>}
    </li>
  );
}
