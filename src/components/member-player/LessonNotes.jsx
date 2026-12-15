// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import the texts.
import { playerText } from '../../data/member/player';

// Written notes of the lesson in the player: the overview of the lesson and, when the coach attached one, a link to the lesson PDF.
export default function LessonNotes({ lesson, category }) {
  // Read the texts and icons of the card.
  const { icon: Icon, title, overviewTitle, pdfLabel, pdfIcon: PdfIcon, fallback } = playerText.notes;
  // The fallback text is shown only when the lesson has neither an overview nor a PDF.
  const isEmpty = !lesson.description && !lesson.pdfUrl;

  // Render the heading, the overview and the PDF link.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-extrabold sm:text-base">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-xl bg-cream text-base text-gold-dark">
              <Icon />
            </span>
            {title}
          </h2>
          {category && <StatusPill tone="neutral">{category}</StatusPill>}
        </div>

        {isEmpty && <p className="rounded-xl bg-alabaster p-3 text-[11px] text-muted sm:text-xs">{fallback}</p>}
        {lesson.description && (
          <div className="rounded-xl bg-alabaster p-3">
            <p className="flex items-center gap-1.5 text-xs font-extrabold">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
              {overviewTitle}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{lesson.description}</p>
          </div>
        )}
        {lesson.pdfUrl && (
          <Button href={lesson.pdfUrl} variant="soft" size="sm" icon={<PdfIcon aria-hidden="true" />} className="w-fit">
            {pdfLabel}
          </Button>
        )}
      </PanelCard>
    </Reveal>
  );
}
