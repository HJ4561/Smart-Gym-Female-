// Import shared pieces.
import Reveal from '../ui/Reveal';
// Import the texts.
import { coursesText } from '../../data/member/courses';
import { t as tr } from '../../i18n/translate';

// Three short cards that explain the benefits of the courses; each has a gold edge on top.
export default function CourseHighlights() {
  // Render the cards; they rise into place one after another.
  return (
    <section aria-label={tr("Course benefits")} className="grid gap-2.5 md:grid-cols-3">
      {coursesText.highlights.map(({ icon: Icon, title, text }, index) => (
        <Reveal key={title} from="up" distance={40} duration={0.6} delay={index * 0.08}>
          <article className="h-full rounded-2xl border-t-4 border-gold bg-white p-3.5 shadow-card">
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-gold-soft text-lg text-gold-dark">
              <Icon />
            </span>
            <h3 className="mt-2 text-sm font-extrabold leading-snug">{title}</h3>
            <p className="mt-1 text-[11px] leading-relaxed text-muted sm:text-xs">{text}</p>
          </article>
        </Reveal>
      ))}
    </section>
  );
}
