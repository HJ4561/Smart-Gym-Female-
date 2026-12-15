// Import the router hook that reads the preselected plan from the address.
import { useSearchParams } from "react-router-dom";
// Import the SEO helper and shared building blocks.
import Seo from "../components/layout/Seo";
import PageHero from "../components/shared/PageHero";
import Container from "../components/ui/Container";
// Import the signup steps.
import JoinStepper from "../components/join/JoinStepper";
import DetailsStep from "../components/join/DetailsStep";
import SelfieStep from "../components/join/SelfieStep";
import PlanStep from "../components/join/PlanStep";
import PaymentStep from "../components/join/PaymentStep";
// Import the flow hook and the content.
import { useJoinFlow } from "../hooks/useJoinFlow";
import { sanitizeInput } from "../utils/fieldRules";
import { joinHero } from "../data/join";
import { t as tr } from '../i18n/translate';

// Read a positive whole number from the address, or return the fallback.
function readPositiveInt(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
}

// Join page: assembles the signup steps; all state and requests live in the useJoinFlow hook.
export default function JoinPage() {
  // Plan and duration can be preselected from a plan card, for example /join?plan=2&months=3.
  const [searchParams] = useSearchParams();
  // A referral link such as /join?ref=6777M63K carries the referral code; it is cleaned with the same rule as the referral field.
  const flow = useJoinFlow({
    initialPlanId: readPositiveInt(searchParams.get("plan"), null),
    initialMonths: Math.min(readPositiveInt(searchParams.get("months"), 1), 24),
    initialReferralCode: sanitizeInput(searchParams.get("ref") ?? "", "referralCode"),
  });

  // Render the hero, the progress indicator and the current step.
  return (
    <>
      <Seo
        title={tr("Join")}
        description={tr("Join SMARTGYM online: enter your details, take a live selfie, choose a plan and pay securely with Mada, Visa, Mastercard or STC Pay.")}
      />
      <PageHero
        tag={joinHero.tag}
        tagIcon={joinHero.tagIcon}
        title={joinHero.title}
        highlight={joinHero.highlight}
        description={joinHero.description}
        pills={joinHero.pills}
        image={joinHero.image}
        imageAlt={joinHero.imageAlt}
      />
      <section data-guide="join" aria-label={tr("Membership signup")} className="py-6 md:py-8">
        <Container className="max-w-2xl">
          <JoinStepper current={flow.step} />
          <div className="rounded-3xl bg-white p-4 shadow-card sm:p-6">
            {flow.step === "details" && (
              <DetailsStep
                initialValues={flow.detailsDefaults}
                serverErrors={flow.serverErrors}
                checkReferralOnOpen={flow.details === null}
                onNext={flow.saveDetails}
              />
            )}
            {flow.step === "selfie" && (
              <SelfieStep
                photo={flow.photo}
                serverErrors={flow.serverErrors}
                onVerified={flow.saveVerifiedPhoto}
                onRetake={flow.clearPhoto}
                onNext={() => flow.setStep("plan")}
                onBack={() => flow.setStep("details")}
              />
            )}
            {flow.step === "plan" && (
              <PlanStep
                planId={flow.planId}
                months={flow.months}
                submitting={flow.submitting}
                serverErrors={flow.serverErrors}
                onSelectPlan={flow.setPlanId}
                onChangeMonths={flow.setMonths}
                onSubmit={flow.submitRegistration}
                onBack={() => flow.setStep("selfie")}
              />
            )}
            {flow.step === "payment" && (
              <PaymentStep registration={flow.registration} onBack={() => flow.setStep("plan")} />
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
