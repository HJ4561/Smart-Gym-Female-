// Import React helpers.
import { useState } from 'react';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import AdminTabs from '../../components/admin-shared/AdminTabs';
// Import the trainers and courses sections.
import TrainerStats from '../../components/admin-trainers/TrainerStats';
import TrainerFilters from '../../components/admin-trainers/TrainerFilters';
import TrainersGrid from '../../components/admin-trainers/TrainersGrid';
import TrainerForm from '../../components/admin-trainers/TrainerForm';
import TrainerPortalDialog from '../../components/admin-trainers/TrainerPortalDialog';
import CoursesPanel from '../../components/admin-courses/CoursesPanel';
// Import the hook and the texts.
import { useTrainerDirectory } from '../../hooks/useTrainerDirectory';
import { adminTrainersText } from '../../data/admin/trainers';
import { t as tr } from '../../i18n/translate';

// Trainers and courses: the trainer statistics, list and form, and a tab for the course catalogue.
export default function AdminTrainersPage() {
  // Read the texts of the header, the tabs and the states.
  const { header, tabs, loadingLabel, errorMessage } = adminTrainersText;
  const { hoursIcon: HoursIcon } = header;
  // Selected tab and whether the courses tab was opened; once opened it stays loaded while the page is open.
  const [tab, setTab] = useState('trainers');
  const [coursesOpened, setCoursesOpened] = useState(false);
  // Get the state and actions of the trainer list.
  const directory = useTrainerDirectory();

  // Switch the tab and remember that the courses tab was opened.
  const changeTab = (id) => {
    setTab(id);
    if (id === 'courses') setCoursesOpened(true);
  };

  // Render the header, the tabs and the panel of the selected tab.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Trainers & Courses")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-trainers-title">
        <Button to={header.hoursTo} variant="light" size="sm" icon={<HoursIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide shadow-card">
          {header.hoursLabel}
        </Button>
      </MemberPageHeader>
      <AdminTabs tabs={tabs.items} active={tab} onChange={changeTab} label={tabs.label} />
      {tab === 'trainers' && (
        <div role="tabpanel" id="trainers-panel" aria-labelledby="trainers-tab" className="flex flex-col gap-2.5 sm:gap-3">
          <AsyncState loading={directory.statsLoading} error={directory.statsError} onRetry={directory.reloadStats} loadingLabel={loadingLabel} errorMessage={errorMessage}>
            {directory.stats && <TrainerStats stats={directory.stats} />}
          </AsyncState>
          <TrainerFilters directory={directory} />
          <FormAlert status={directory.notice.status} message={directory.notice.message} />
          {directory.form && (
            <TrainerForm
              key={`${directory.form.mode}-${directory.form.trainer?.id ?? 'new'}`}
              mode={directory.form.mode}
              trainer={directory.form.trainer}
              busy={directory.formBusy}
              error={directory.formError}
              fieldErrors={directory.formFieldErrors}
              onSubmit={directory.saveTrainer}
              onCancel={directory.closeForm}
            />
          )}
          {directory.portalFor && <TrainerPortalDialog key={directory.portalFor.id} trainer={directory.portalFor} busy={directory.portalBusy} error={directory.portalError} onSubmit={directory.grantPortal} onCancel={directory.closePortal} />}
          <TrainersGrid directory={directory} />
        </div>
      )}
      {coursesOpened && (
        <div role="tabpanel" id="courses-panel" aria-labelledby="courses-tab" hidden={tab !== 'courses'}>
          <CoursesPanel />
        </div>
      )}
    </div>
  );
}
