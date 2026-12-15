// Import shared pieces.
import Reveal from '../ui/Reveal';
import MemberSectionTitle from '../member-shared/MemberSectionTitle';
// Import the cards of the section.
import DirectiveCard from './DirectiveCard';
import NextModuleCard from './NextModuleCard';
import FloorLoadCard from './FloorLoadCard';
// Import the texts.
import { dashboardText } from '../../data/member/dashboard';

// Section "For you today": the suggestion cards of the backend on the left and the live load of the gym floor on the right.
// While the backend sends no suggestion, the card with the next course module takes their place.
export default function DirectivesSection({ directives, nextWorkout, facility }) {
  // Read the texts of the section title.
  const { eyebrow, title, highlight } = dashboardText.directives;
  // A single card uses the whole width of its area.
  const singleCardClass = directives.length <= 1 ? 'sm:col-span-2' : undefined;

  // Render the section title and the cards.
  return (
    <section aria-labelledby="directives-title" className="flex flex-col gap-3">
      <Reveal from="left" distance={40} duration={0.6}>
        <MemberSectionTitle id="directives-title" eyebrow={eyebrow} title={title} highlight={highlight} />
      </Reveal>

      <div className="grid gap-2.5 lg:grid-cols-3">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-2">
          {directives.length > 0 ? (
            directives.map((directive) => <DirectiveCard key={directive.id} directive={directive} className={singleCardClass} />)
          ) : (
            <NextModuleCard nextWorkout={nextWorkout} className={singleCardClass} />
          )}
        </div>
        <FloorLoadCard facility={facility} />
      </div>
    </section>
  );
}
