// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the staff sections.
import StaffStats from '../../components/admin-staff/StaffStats';
import StaffFilters from '../../components/admin-staff/StaffFilters';
import StaffTable from '../../components/admin-staff/StaffTable';
import StaffForm from '../../components/admin-staff/StaffForm';
// Import the hook and the texts.
import { useStaffRoster } from '../../hooks/useStaffRoster';
import { adminStaffText } from '../../data/admin/staff';
import { t as tr } from '../../i18n/translate';
import ClockLocation from '../../components/staff-clock/ClockLocation';

// Staff directory: statistics, the roster with filters, the staff form and the row actions.
export default function AdminStaffPage() {
  // Read the texts and icons of the header and the states.
  const { header, loadingLabel, errorMessage } = adminStaffText;
  const { exportIcon: ExportIcon, addIcon: AddIcon } = header;
  // Get the state and actions of the roster.
  const roster = useStaffRoster();

  // Render the header, the statistics, the toolbar, the form and the roster.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Staff")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-staff-title">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="light" size="sm" onClick={roster.exportRoster} icon={<ExportIcon aria-hidden="true" className="size-4" />} className="shadow-card">
            {header.exportLabel}
          </Button>
          <Button type="button" size="sm" onClick={roster.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {header.addLabel}
          </Button>
        </div>
      </MemberPageHeader>
      <ClockLocation />
      <AsyncState loading={roster.statsLoading} error={roster.statsError} onRetry={roster.reloadStats} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {roster.stats && <StaffStats stats={roster.stats} />}
      </AsyncState>
      <StaffFilters roster={roster} />
      <FormAlert status={roster.notice.status} message={roster.notice.message} />
      {roster.form && (
        <StaffForm
          key={`${roster.form.mode}-${roster.form.member?.id ?? 'new'}`}
          mode={roster.form.mode}
          member={roster.form.member}
          self={roster.form.member ? roster.isSelf(roster.form.member) : false}
          canResetPassword={roster.form.member ? roster.canSendSignIn(roster.form.member) : false}
          busy={roster.formBusy}
          error={roster.formError}
          fieldErrors={roster.formFieldErrors}
          onSubmit={roster.saveMember}
          onDelete={roster.deleteFromForm}
          onResetPassword={roster.requestSignIn}
          onCancel={roster.closeForm}
        />
      )}
      <StaffTable roster={roster} />
    </div>
  );
}
