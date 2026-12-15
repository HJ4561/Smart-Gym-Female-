// Import router link and icons.
import { Link } from 'react-router-dom';
import { MdArrowBack, MdSupportAgent, MdFitnessCenter } from 'react-icons/md';
// Import shared pieces.
import Container from '../ui/Container';
import SectionTag from '../ui/SectionTag';
import HighlightedText from '../ui/HighlightedText';
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
// Import data and constants.
import { notFoundContent } from '../../data/notFound';
import { ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// Centered 404 illustration, message and quick links.
export default function NotFoundContent() {
  // Render the numerals with a gold badge in the middle, then the message and actions.
  return (
    <section data-guide="not-found" aria-labelledby="not-found-title" className="relative overflow-hidden py-12 sm:py-16">
      {/* Soft decorative glow in the corner. */}
      <span aria-hidden="true" className="hero-glow -left-24 top-auto bottom-0 size-72" />
      <Container className="relative flex flex-col items-center gap-4 text-center">
        <Reveal from="left">
          <SectionTag>{notFoundContent.tag}</SectionTag>
        </Reveal>

        {/* Large 404 where the zero is replaced by a gold dumbbell badge. */}
        <div aria-hidden="true" className="flex items-center gap-2">
          <Reveal as="span" from="left" className="numeral-404">4</Reveal>
          <Reveal
            as="span"
            from="zoom"
            delay={0.2}
            className="grid size-20 place-items-center rounded-full bg-gold text-charcoal shadow-gold sm:size-28"
          >
            <MdFitnessCenter className="size-9 sm:size-12" />
          </Reveal>
          <Reveal as="span" from="right" className="numeral-404">4</Reveal>
        </div>

        <Reveal
          as="h1"
          from="left"
          delay={0.1}
          id="not-found-title"
          className="text-2xl font-extrabold tracking-tight sm:text-3xl"
        >
          <HighlightedText text={notFoundContent.title} highlight={notFoundContent.highlight} />
        </Reveal>
        <Reveal
          as="p"
          from="right"
          delay={0.15}
          className="max-w-md text-xs leading-relaxed text-muted sm:text-sm"
        >
          {notFoundContent.description}
        </Reveal>

        <Reveal from="up" delay={0.25} className="flex flex-wrap justify-center gap-2">
          <Button to={ROUTES.HOME} icon={<MdArrowBack aria-hidden="true" className="order-first" />}>
            {tr("Back to Home")}
          </Button>
          <Button to={ROUTES.CONTACT} variant="dark" icon={<MdSupportAgent aria-hidden="true" />}>
            {tr("Contact Us")}
          </Button>
        </Reveal>

        <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-muted">{tr("Or explore popular destinations:")}</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {notFoundContent.destinations.map(({ label, to, icon: Icon }) => (
            <li key={label}>
              <Link to={to} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-card transition-colors hover:bg-gold">
                <Icon aria-hidden="true" className="size-4 text-gold-dark" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
