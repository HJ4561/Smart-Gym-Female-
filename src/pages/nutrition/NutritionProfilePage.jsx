// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import SecurityCard from '../../components/member-profile/SecurityCard';
// Import the form, the hook and the texts.
import ProfileForm from '../../components/nutrition-portal/ProfileForm';
import { useNutritionProfile } from '../../hooks/useNutritionProfile';
import { nutritionProfileText } from '../../data/nutritionPortal/profile';
import { t as tr } from '../../i18n/translate';

// Profile & Security of the nutrition portal: the public profile that members read, and the two-step verification card.
export default function NutritionProfilePage() {
  // Read the texts of the page.
  const { header, loadingLabel, errorMessage } = nutritionProfileText;
  // Load the profile and own the submissions.
  const page = useNutritionProfile();
  const data = page.resource.data;

  // Render the header, the notices, the form and the security card.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Profile & Security")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="nutrition-profile-title" />
      <FormAlert status={page.notice.status} message={page.notice.message} />
      <FormAlert status={page.acceptingMutation.error ? 'error' : 'idle'} message={page.acceptingMutation.error} />
      <AsyncState loading={page.resource.loading} error={page.resource.error} onRetry={page.resource.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && (
          <ProfileForm
            key={data.profile.id}
            profile={data.profile}
            pending={Boolean(data.pendingChange)}
            busy={page.saveMutation.busy}
            error={page.saveMutation.error}
            fieldErrors={page.saveMutation.fieldErrors}
            acceptingBusy={page.acceptingMutation.busy}
            onToggleAccepting={page.setAccepting}
            onSubmit={page.submit}
          />
        )}
      </AsyncState>
      <SecurityCard />
    </div>
  );
}
