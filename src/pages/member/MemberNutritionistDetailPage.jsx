// Import React and router helpers.
import { useEffect } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the profile sections.
import NutritionistProfileCard from "../../components/member-nutrition/NutritionistProfileCard";
import NutritionistAboutSection from "../../components/member-nutrition/NutritionistAboutSection";
import PlanRequestPanel from "../../components/member-nutrition/PlanRequestPanel";
// Import hooks, texts and constants.
import { useNutritionistProfile } from "../../hooks/useNutritionistProfile";
import { nutritionistDetailText } from "../../data/member/nutritionistDetail";
import { nutritionText } from "../../data/member/nutrition";
import { MEMBER_ROUTES } from "../../constants/routes";

// Content of the page once the specialist is loaded: the back link, the profile header with its figures, then the biography and steps beside the plan request panel.
function NutritionistDetailContent({ nutritionist }) {
  // The hash of the address decides whether the request panel is scrolled into view.
  const { hash } = useLocation();
  const { backLabel, backIcon: BackIcon } = nutritionistDetailText;

  // Scroll to the request panel when the member came from a "Request plan" button.
  useEffect(() => {
    if (hash === "#request")
      document
        .getElementById("request")
        ?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [hash]);

  // Render the header, then the two columns.
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <Link
        to={MEMBER_ROUTES.NUTRITIONISTS}
        className="inline-flex w-fit items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
      >
        <BackIcon aria-hidden="true" className="size-4" />
        {backLabel}
      </Link>
      <NutritionistProfileCard nutritionist={nutritionist} />
      <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <NutritionistAboutSection nutritionist={nutritionist} />
        <PlanRequestPanel nutritionist={nutritionist} />
      </div>
    </div>
  );
}

// State shown when the specialist does not exist.
function NutritionistNotFound() {
  // Read the texts and the icon of the state.
  const {
    icon: Icon,
    title,
    text,
    actionLabel,
  } = nutritionistDetailText.notFound;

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
        to={MEMBER_ROUTES.NUTRITIONISTS}
        variant="dark"
        size="sm"
        className="mt-1"
      >
        {actionLabel}
      </Button>
    </PanelCard>
  );
}

// Specialist profile page: reads the specialist from the address, loads it and assembles the sections only.
export default function MemberNutritionistDetailPage() {
  // The address names the specialist by the numeric identifier of the backend.
  const { nutritionistId } = useParams();
  const { data, loading, error, reload } =
    useNutritionistProfile(nutritionistId);
  // A missing specialist has its own state; every other failure offers a retry.
  const notFound = error?.status === 404;

  // Render the state that fits the result.
  return (
    <>
      <Seo title={data?.name ?? "Specialist"} noindex />
      <AsyncState
        loading={loading}
        error={notFound ? null : error}
        onRetry={reload}
        loadingLabel={nutritionText.loadingLabel}
        errorMessage={nutritionText.errorMessage}
      >
        {notFound && <NutritionistNotFound />}
        {data && <NutritionistDetailContent nutritionist={data} />}
      </AsyncState>
    </>
  );
}
