// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ReviewForm from '../member-shared/ReviewForm';
// Import the API call and the texts.
import { reviewTrainer } from '../../api/trainers.api';
import { reviewsText } from '../../data/member/reviews';

// Card in which the member rates a coach; the shared review form does the work.
export default function TrainerReviewCard({ trainer }) {
  // Read the texts of the card.
  const texts = reviewsText.trainer;

  // Render the heading, the short text and the form.
  return (
    <Reveal from="left" distance={50} duration={0.7} delay={0.05}>
      <PanelCard className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-extrabold sm:text-base">{texts.title}</h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{texts.description}</p>
        </div>
        <ReviewForm submitReview={(values) => reviewTrainer(trainer.id, values)} texts={texts} />
      </PanelCard>
    </Reveal>
  );
}
