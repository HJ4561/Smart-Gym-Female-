// Import the router link and the shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';

// Shortcut cards to the pages of a staff portal: a small heading and one card per link with its icon, name and description.
export default function StaffQuickLinks({ title, links }) {
  // Render the heading and the cards.
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">{title}</h2>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {links.map(({ label, description, icon: Icon, to }, index) => (
          <li key={to}>
            <Reveal from="up" distance={30} duration={0.6} delay={index * 0.05} className="h-full">
              <Link to={to} className="flex h-full items-start gap-3 rounded-2xl bg-white p-3 shadow-card transition-shadow hover:shadow-card-hover focus-visible:outline-gold">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-xl text-gold-dark">
                  <Icon />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-extrabold">{label}</span>
                  <span className="text-[11px] text-muted">{description}</span>
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
