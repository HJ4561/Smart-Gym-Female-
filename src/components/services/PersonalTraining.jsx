// Import icons.
import { MdDownload } from 'react-icons/md';
// Import shared pieces.
import Container from '../ui/Container';
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import SmartImage from '../ui/SmartImage';
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
// Import data and constants.
import { servicesPersonalTraining as pt } from '../../data/services';
import { ANCHORS } from '../../constants/routes';

// Personal training showcase with a photo, benefits and two actions.
export default function PersonalTraining() {
  // Render the photo on the left and the benefits on the right.
  return (
    <section data-guide="personal-training" id="personal-training" aria-labelledby="pt-title" className="bg-alabaster py-8 md:py-10">
      <Container>
        <div className="grid overflow-hidden rounded-3xl bg-white shadow-card md:grid-cols-[0.8fr_1.2fr]">
          <Reveal from="left" className="h-56 md:h-auto">
            <SmartImage src={pt.image} alt={pt.imageAlt} />
          </Reveal>
          <Reveal from="right" delay={0.15} className="flex flex-col items-start gap-3 p-5 sm:p-7">
            <SectionTag icon={pt.tagIcon}>{pt.tag}</SectionTag>
            <h2 id="pt-title" className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
              <HighlightedText text={pt.title} highlight={pt.highlight} />
            </h2>
            <p className="text-xs leading-relaxed text-muted sm:text-sm">{pt.text}</p>
            <ul className="flex flex-col gap-2.5">
              {pt.benefits.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-start gap-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold">{title}</p>
                    <p className="text-[11px] leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button to={ANCHORS.BOOKING_FORM} data-mascot="pt-book">{pt.primaryLabel}</Button>
              <Button href={pt.brochureHref} variant="soft" icon={<MdDownload aria-hidden="true" />} download>
                {pt.secondaryLabel}
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
