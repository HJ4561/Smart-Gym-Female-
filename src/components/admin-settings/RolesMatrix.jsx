// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts.
import { adminSettingsText } from '../../data/admin/settings';

// Access matrix: one card per role with the sign-in state and the lists of things the role can and cannot do.
export default function RolesMatrix({ access }) {
  // Read the texts and icons of the matrix.
  const { eyebrow, title, note, icon: Icon, adminSignIn, noAdmin, canIcon: CanIcon, cannotIcon: CannotIcon, empty } = adminSettingsText.roles;

  // Render the heading and one card per role.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard as="section" aria-label={title} className="flex flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-xl text-gold-dark">
              <Icon />
            </span>
            <div className="leading-tight">
              <p className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
              <h2 className="text-base font-extrabold uppercase">{title}</h2>
            </div>
          </div>
          <span className="rounded-full bg-alabaster px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-muted">{note}</span>
        </header>
        {access.length === 0 ? (
          <p className="rounded-xl bg-alabaster p-4 text-center text-[11px] text-muted">{empty}</p>
        ) : (
          <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
            {access.map((entry) => (
              <article key={entry.role} aria-label={entry.role} className="flex flex-col gap-2 rounded-xl bg-alabaster p-3">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <h3 className="text-xs font-extrabold capitalize">{entry.role}</h3>
                  <StatusPill tone={entry.portal ? 'success' : 'muted'}>{entry.portal ? adminSignIn : noAdmin}</StatusPill>
                </div>
                <ul className="flex flex-col gap-1">
                  {entry.can.map((line) => (
                    <li key={line} className="flex items-start gap-1.5 text-[11px] leading-snug">
                      <CanIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                      {line}
                    </li>
                  ))}
                  {/* Refused actions follow the allowed ones in a softer colour. */}
                  {entry.cannot.map((line) => (
                    <li key={line} className="flex items-start gap-1.5 text-[11px] leading-snug text-muted">
                      <CannotIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                      {line}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
