// Import React helpers.
import { useState } from 'react';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the trainer hours sections.
import HoursStats from '../../components/admin-trainer-hours/HoursStats';
import HoursToolbar from '../../components/admin-trainer-hours/HoursToolbar';
import TrainerHoursCard from '../../components/admin-trainer-hours/TrainerHoursCard';
import SessionsPanel from '../../components/admin-trainer-hours/SessionsPanel';
// Import the hook and the texts.
import { useTrainerHours } from '../../hooks/useTrainerHours';
import { adminTrainerHoursText } from '../../data/admin/trainerHours';
import { t as tr } from '../../i18n/translate';

// Trainer hours: statistics, the weekly hours of every trainer with an editor, and the booked 1:1 sessions.
export default function AdminTrainerHoursPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage, emptyMessage } = adminTrainerHoursText;
  const { downloadIcon: DownloadIcon } = header;
  // Selected tab and whether the sessions tab was opened; once opened it stays loaded while the page is open.
  const [tab, setTab] = useState('hours');
  const [sessionsOpened, setSessionsOpened] = useState(false);
  // Get the state and actions of the hours.
  const hours = useTrainerHours();

  // Switch the tab and remember that the sessions tab was opened.
  const changeTab = (id) => {
    setTab(id);
    if (id === 'sessions') setSessionsOpened(true);
  };

  // Render the header, then the content once the hours are loaded; the PDF button opens the print dialog, where "Save as PDF" is offered.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Trainer Hours")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-trainer-hours-title">
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <Button type="button" variant="dark" size="sm" onClick={() => window.print()} icon={<DownloadIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {header.downloadLabel}
          </Button>
        </div>
      </MemberPageHeader>
      {hours.ready && <HoursStats summary={hours.summary} />}
      {hours.ready && <HoursToolbar tab={tab} onTabChange={changeTab} query={hours.query} onQueryChange={hours.setQuery} accepting={hours.accepting} onAcceptingChange={hours.setAccepting} />}
      {tab === 'hours' && (
        <div role="tabpanel" id="hours-panel" aria-labelledby="hours-tab" className="flex flex-col gap-2.5 sm:gap-3">
          <AsyncState loading={hours.loading} error={hours.error} onRetry={hours.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
            <FormAlert status={hours.notice.status} message={hours.notice.message} />
            {hours.visible.length === 0 ? (
              <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">{emptyMessage}</p>
            ) : (
              hours.visible.map((trainer, index) => (
                <TrainerHoursCard
                  key={trainer.id}
                  trainer={trainer}
                  index={index}
                  editing={hours.editId === trainer.id}
                  saving={hours.saving}
                  saveError={hours.saveError}
                  saveFieldErrors={hours.saveFieldErrors}
                  onEdit={hours.openEditor}
                  onCancel={hours.closeEditor}
                  onSave={hours.saveHours}
                />
              ))
            )}
          </AsyncState>
        </div>
      )}
      {sessionsOpened && (
        <div role="tabpanel" id="sessions-panel" aria-labelledby="sessions-tab" hidden={tab !== 'sessions'}>
          <SessionsPanel trainers={hours.trainers} onChanged={hours.refresh} />
        </div>
      )}
    </div>
  );
}
