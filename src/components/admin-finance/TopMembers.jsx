// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { formatMoney } from '../../utils/formatMoney';
import { cn } from '../../utils/cn';

// Card with the members who paid the most over all time; the first place is highlighted. "data" is null when the answer could not be loaded.
export default function TopMembers({ data, currency }) {
  // Read the texts and the icon of the card.
  const { eyebrow, title, icon: Icon, idPrefix, footerPrefix, empty } = adminFinanceText.top;
  const { unavailableMessage } = adminFinanceText;

  // Render the heading, the ranked list and the footer.
  return (
    <Reveal from="right" distance={40} duration={0.6} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
          <Icon aria-hidden="true" className="size-5 text-gold" />
        </div>

        {data === null ? (
          <p role="status" className="text-[11px] text-muted sm:text-xs">
            {unavailableMessage}
          </p>
        ) : (
          <>
            {data.members.length === 0 ? (
              <p className="rounded-xl bg-alabaster/70 p-4 text-center text-[11px] text-muted">{empty}</p>
            ) : (
              <ol className="flex flex-col gap-1.5">
                {data.members.map((member, index) => (
                  <li key={`${member.id}-${index}`} className={cn('flex items-center justify-between gap-2 rounded-xl p-2', index === 0 ? 'bg-gold-soft/70' : '')}>
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={cn('grid size-5 shrink-0 place-items-center rounded-full text-[9px] font-bold', index === 0 ? 'bg-gold text-charcoal' : 'bg-alabaster text-muted')}>{member.rank}</span>
                      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-[10px] font-bold text-gold-dark">
                        {member.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-1 text-xs font-extrabold leading-tight">
                          <span className="truncate">{member.name}</span>
                          {member.tier && (
                            <StatusPill tone="neutral" className="bg-white text-[8px]">
                              {member.tier}
                            </StatusPill>
                          )}
                        </p>
                        <p className="text-[10px] text-muted">
                          {idPrefix}
                          {member.id}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-xs font-extrabold">
                      {currency} {formatMoney(member.ltv)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-auto flex flex-wrap items-center justify-between gap-1 rounded-xl bg-alabaster px-3 py-2 text-[10px] font-bold uppercase tracking-wide">
              <span>
                {footerPrefix} {currency} {formatMoney(data.total)}
              </span>
            </p>
          </>
        )}
      </PanelCard>
    </Reveal>
  );
}
