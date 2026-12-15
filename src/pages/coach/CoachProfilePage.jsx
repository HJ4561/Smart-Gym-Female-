// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the profile card and the existing 2-step verification card.
import CoachProfileCard from '../../components/coach-profile/CoachProfileCard';
import SecurityCard from '../../components/member-profile/SecurityCard';
// Import the hook and the texts.
import { useCoachProfile } from '../../hooks/useCoachProfile';
import { coachProfileText } from '../../data/coach/profile';
import { t as tr } from '../../i18n/translate';

// Profile & Security: the public profile and photo that members see, and below it the 2-step verification card of the account.
export default function CoachProfilePage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage } = coachProfileText;
  // Get the state and the actions of the profile.
  const form = useCoachProfile();

  // Render the header, the profile card once the profile is loaded, and the security card, which does not depend on the profile.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Profile & Security")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-profile-title" />
      <AsyncState loading={form.loading} error={form.error} onRetry={form.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {form.profile && form.draft && <CoachProfileCard form={form} />}
      </AsyncState>
      <SecurityCard />
    </div>
  );
}
