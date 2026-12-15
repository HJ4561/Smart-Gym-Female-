// Import the router helpers.
import { useParams } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PlanEditor from '../../components/admin-nutrition/PlanEditor';
import ScanForm from '../../components/admin-nutrition/ScanForm';
// Import the sections of the page, the hook and the texts.
import ClientStats from '../../components/nutrition-portal/ClientStats';
import ClientPlansPanel from '../../components/nutrition-portal/ClientPlansPanel';
import ClientScansPanel from '../../components/nutrition-portal/ClientScansPanel';
import ClientMealsPanel from '../../components/nutrition-portal/ClientMealsPanel';
import { useNutritionClient } from '../../hooks/useNutritionClient';
import { nutritionClientsText } from '../../data/nutritionPortal/clients';

// Page of one client: the progress tiles, the plans with the adjust dialog, the body scans with the scan form and the meals of the last days.
export default function NutritionClientPage() {
  // Read the id of the member from the address and the texts of the page.
  const { memberId } = useParams();
  const { detail } = nutritionClientsText;
  const { allClientsIcon: AllIcon } = detail;
  // Load the client and own the dialogs.
  const page = useNutritionClient(memberId);
  const data = page.client.data;
  const member = data?.member;
  const subtitle = member ? [member.email, member.phone, member.membershipPlan].filter(Boolean).join(' · ') : '';

  // Render the header, the notice and the sections inside the loading and error states.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={detail.seoSuffix} noindex />
      <MemberPageHeader title={member?.name || detail.noName} highlight={member?.name || detail.noName} description={subtitle} titleId="nutrition-client-title">
        <Button to={detail.allClientsTo} variant="light" size="sm" icon={<AllIcon aria-hidden="true" className="size-4" />}>
          {detail.allClientsLabel}
        </Button>
      </MemberPageHeader>
      <FormAlert status={page.notice.status} message={page.notice.message} />
      <AsyncState loading={page.client.loading} error={page.client.error} onRetry={page.client.reload} loadingLabel={detail.loadingLabel} errorMessage={detail.errorMessage}>
        {data && (
          <>
            <ClientStats summary={data.summary} />
            <ClientMealsPanel days={data.meals} />
            <ClientPlansPanel plans={data.plans} onAdjust={page.openPlan} />
            <ClientScansPanel scans={data.scans} onAdd={page.openScan} />
          </>
        )}
      </AsyncState>
      {page.editing && (
        <PlanEditor
          plan={page.editing}
          busy={page.planMutation.busy}
          error={page.planMutation.error}
          fieldErrors={page.planMutation.fieldErrors}
          onSubmit={page.savePlan}
          onCancel={page.closePlan}
          showHistory={false}
          offerReviewed={false}
          description={detail.planDescription}
        />
      )}
      {page.scanning && <ScanForm busy={page.scanMutation.busy} error={page.scanMutation.error} fieldErrors={page.scanMutation.fieldErrors} onSubmit={page.saveScan} onCancel={page.closeScan} />}
    </div>
  );
}
