// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import FormAlert from "../../components/ui/FormAlert";
import MemberPageHeader from "../../components/member-shared/MemberPageHeader";
// Import the profile sections.
import ProfileSummaryCard from "../../components/member-profile/ProfileSummaryCard";
import ProfileEditForm from "../../components/member-profile/ProfileEditForm";
import BiometricMetrics from "../../components/member-profile/BiometricMetrics";
import BodyScanCard from "../../components/member-profile/BodyScanCard";
import TelemetryHistoryCard from "../../components/member-profile/TelemetryHistoryCard";
import PersonalRecordsCard from "../../components/member-profile/PersonalRecordsCard";
import DigitalPassCard from "../../components/member-profile/DigitalPassCard";
import ReferralCard from "../../components/member-profile/ReferralCard";
import SecurityCard from "../../components/member-profile/SecurityCard";
import PasswordCard from "../../components/member-profile/PasswordCard";
// Import hooks and texts.
import { useAuthSession } from "../../hooks/useAuthSession";
import { useProfile } from "../../hooks/useProfile";
import { useDossierExport } from "../../hooks/useDossierExport";
import { useProfileEdit } from "../../hooks/useProfileEdit";
import { profileText } from "../../data/member/profile";
import { t as tr } from '../../i18n/translate';

// Content of the page once the profile is loaded; it owns the dossier export and the profile edit panel.
function ProfileContent({ member, profile }) {
  // Prepare the function that downloads the dossier.
  const exportDossier = useDossierExport(member, profile);
  // Prepare the profile edit panel: its open state, the form and the result of a save.
  const edit = useProfileEdit();

  // Render the save notice, the summary with the edit panel, the metrics, the rows of cards and the security row.
  return (
    <>
      {/* Confirmation of a saved profile, shown above the cards. */}
      <FormAlert
        status={edit.notice ? "success" : "idle"}
        message={edit.notice}
      />
      <ProfileSummaryCard
        member={member}
        profile={profile}
        onExport={exportDossier}
        onEdit={edit.toggle}
        editOpen={edit.isOpen}
      />
      {/* The form panel sits directly under the summary card and is absent while it is closed. */}
      {edit.isOpen && <ProfileEditForm edit={edit} member={member} />}
      <BiometricMetrics
        scan={profile.latestScan}
        changes={profile.changes}
        totalTonnageKg={profile.totalTonnageKg}
      />
      <div className="grid items-stretch gap-2.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <BodyScanCard scan={profile.latestScan} />
        <TelemetryHistoryCard
          scans={profile.scans}
          insight={profile.insight}
          changes={profile.changes}
          totalTonnageKg={profile.totalTonnageKg}
        />
      </div>
      <div className="grid items-stretch gap-2.5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <PersonalRecordsCard records={profile.records} />
        <DigitalPassCard
          holder={member.fullName}
          planLabel={profile.planLabel}
          pass={profile.pass}
          membershipLeft={profile.membershipLeft}
        />
      </div>
      <ReferralCard />
      {/* Security row: the 2-step verification next to the password. */}
      <div className="grid items-stretch gap-2.5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <SecurityCard />
        <PasswordCard />
      </div>
    </>
  );
}

// Profile page: loads the member data and assembles the sections only.
export default function MemberProfilePage() {
  // Read the signed-in member and load the profile data.
  const session = useAuthSession();
  const { data, loading, error, reload } = useProfile();
  const { header } = profileText;

  // Render the header, then the content.
  return (
    <>
      <Seo title={tr("Profile")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader
          title={header.title}
          highlight={header.highlight}
          description={header.description}
        />
        <AsyncState
          loading={loading}
          error={error}
          onRetry={reload}
          loadingLabel={profileText.loadingLabel}
          errorMessage={profileText.errorMessage}
        >
          {data && <ProfileContent member={session.member} profile={data} />}
        </AsyncState>
      </div>
    </>
  );
}
