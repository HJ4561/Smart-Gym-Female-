// Import React and router helpers.
import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the profile sections.
import TrainerProfileCard from "../../components/member-trainers/TrainerProfileCard";
import TrainerImpactCard from "../../components/member-trainers/TrainerImpactCard";
import TrainerCoursesSection from "../../components/member-trainers/TrainerCoursesSection";
import TrainerReviewsSection from "../../components/member-trainers/TrainerReviewsSection";
import TrainerReviewCard from "../../components/member-trainers/TrainerReviewCard";
import BookingPanel from "../../components/member-trainers/BookingPanel";
// Import hooks, texts and constants.
import { useTrainerProfile } from "../../hooks/useTrainerProfile";
import { trainerDetailText } from "../../data/member/trainerDetail";
import { trainersText } from "../../data/member/trainers";
import { MEMBER_ROUTES } from "../../constants/routes";

// Content of the page once the coach is loaded: the back link, the profile, the impact, the courses, the reviews and the rating form on the left and the booking panel on the right.
function TrainerDetailContent({ trainer }) {
  // The hash of the address decides whether the booking panel is scrolled into view.
  const { hash } = useLocation();
  const { backLabel, backIcon: BackIcon } = trainerDetailText;

  // Scroll to the booking panel when the member came from a "Book" button.
  useEffect(() => {
    if (hash === "#booking")
      document
        .getElementById("booking")
        ?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [hash]);

  // Render the two columns.
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <Link
        to={MEMBER_ROUTES.TRAINERS}
        className="inline-flex w-fit items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
      >
        <BackIcon aria-hidden="true" className="size-4" />
        {backLabel}
      </Link>
      <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-3">
          <TrainerProfileCard trainer={trainer} />
          <TrainerImpactCard trainer={trainer} />
          <TrainerCoursesSection courses={trainer.courses} />
          <TrainerReviewsSection reviews={trainer.reviewList} />
          <TrainerReviewCard trainer={trainer} />
        </div>
        <BookingPanel trainer={trainer} />
      </div>
    </div>
  );
}

// State shown when the coach does not exist.
function TrainerNotFound() {
  // Read the texts and the icon of the state.
  const { icon: Icon, title, text, actionLabel } = trainerDetailText.notFound;

  // Render the icon, the message and the way back.
  return (
    <PanelCard className="flex flex-col items-center gap-2 py-10 text-center">
      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark"
      >
        <Icon />
      </span>
      <p className="text-sm font-extrabold">{title}</p>
      <p className="max-w-xs text-[11px] text-muted sm:text-xs">{text}</p>
      <Button
        to={MEMBER_ROUTES.TRAINERS}
        variant="dark"
        size="sm"
        className="mt-1"
      >
        {actionLabel}
      </Button>
    </PanelCard>
  );
}

// Coach profile page: reads the coach from the address, loads it and assembles the sections only.
export default function MemberTrainerDetailPage() {
  // The address names the coach by the numeric identifier of the backend.
  const { trainerId } = useParams();
  const { data, loading, error, reload } = useTrainerProfile(trainerId);
  // A missing coach has its own state; every other failure offers a retry.
  const notFound = error?.status === 404;

  // Render the state that fits the result.
  return (
    <>
      <Seo title={data?.name ?? "Coach"} noindex />
      <AsyncState
        loading={loading}
        error={notFound ? null : error}
        onRetry={reload}
        loadingLabel={trainersText.loadingLabel}
        errorMessage={trainersText.errorMessage}
      >
        {notFound && <TrainerNotFound />}
        {data && <TrainerDetailContent trainer={data} />}
      </AsyncState>
    </>
  );
}
