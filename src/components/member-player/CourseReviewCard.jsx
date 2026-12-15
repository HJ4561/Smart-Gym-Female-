// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import ReviewForm from '../member-shared/ReviewForm';
import MyReviewSummary from './MyReviewSummary';
// Import the hook, the API calls and the texts.
import { useRefreshableResource } from '../../hooks/useRefreshableResource';
import { getCourseReviewState, reviewCourse } from '../../api/coursePlayer.api';
import { reviewsText } from '../../data/member/reviews';

// Card in which the member rates the course: the review sent before with its approval state, the form to send or change it, or the reason why a review is not allowed yet.
export default function CourseReviewCard({ courseId }) {
  // Read the texts of the card.
  const texts = reviewsText.course;
  // Load the review state; a failed load falls back to the plain form, and the backend gives the final answer on sending.
  const state = useRefreshableResource(getCourseReviewState, { courseId });
  // True while the member changes the review sent before, and the message after a save.
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState('');
  const review = state.data?.myReview ?? null;

  // After a save the state is loaded again so the card shows the review and its approval state.
  const handleSaved = (message) => {
    setSaved(message);
    setEditing(false);
    state.refresh();
  };

  // Choose what the body of the card shows.
  let body;
  if (state.loading && !state.data && !state.error) {
    body = (
      <p className="flex items-center gap-2 text-[11px] text-muted">
        <Spinner className="size-4 text-gold" />
        {texts.loadingLabel}
      </p>
    );
  } else if (review && !editing) {
    body = (
      <>
        {saved && <FormAlert status="success" message={saved} />}
        <MyReviewSummary review={review} onEdit={() => { setSaved(''); setEditing(true); }} />
      </>
    );
  } else if (!review && state.data && !state.data.canReview) {
    body = <p className="rounded-xl bg-alabaster p-2.5 text-[11px] leading-relaxed text-muted sm:text-xs">{state.data.hint}</p>;
  } else {
    body = (
      <ReviewForm
        submitReview={(values) => reviewCourse(courseId, values)}
        texts={texts}
        initial={review ?? undefined}
        onSaved={handleSaved}
        onCancel={review ? () => setEditing(false) : undefined}
      />
    );
  }

  // Render the heading, the short text and the body.
  return (
    <Reveal from="right" distance={50} duration={0.7} delay={0.15}>
      <PanelCard className="flex flex-col gap-3">
        <div>
          <h2 className="text-sm font-extrabold sm:text-base">{review && !editing ? texts.yourReviewTitle : texts.title}</h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{texts.description}</p>
        </div>
        {body}
      </PanelCard>
    </Reveal>
  );
}
