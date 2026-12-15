// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';

// Row of a settings card: a label on the left and the value on the right; the value can be any content.
export function SettingRow({ label, children, stacked = false }) {
  return (
    <div className={stacked ? 'flex flex-col gap-1.5 border-b border-gold-soft/60 py-2.5' : 'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-gold-soft/60 py-2.5'}>
      <dt className="text-[11px] text-muted sm:text-xs">{label}</dt>
      <dd className="min-w-0 break-words text-right text-[11px] font-bold sm:text-xs">{children}</dd>
    </div>
  );
}

// Card of one settings area: icon, name, an optional badge and the rows.
export default function SettingsCard({ eyebrow, title, icon: Icon, badge, children, index = 0 }) {
  // Render the heading and the rows; the cards rise into place one after another.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={(index % 2) * 0.08} className="h-full">
      <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-1">
        <header className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-xl text-gold-dark">
              <Icon />
            </span>
            <div className="leading-tight">
              <p className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
              <h2 className="text-base font-extrabold uppercase">{title}</h2>
            </div>
          </div>
          {badge && <span className="rounded-full bg-alabaster px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-muted">{badge}</span>}
        </header>
        <dl className="flex flex-1 flex-col">{children}</dl>
      </PanelCard>
    </Reveal>
  );
}
