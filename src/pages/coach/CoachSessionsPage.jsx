// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FormAlert from '../../components/ui/FormAlert';
import Reveal from '../../components/ui/Reveal';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import FilterToolbar from '../../components/ui/FilterToolbar';
import SessionChangeDrawer from '../../components/admin-trainer-hours/SessionChangeDrawer';
// Import the sessions section.
import CoachSessionList from '../../components/coach-sessions/CoachSessionList';
import CoachSessionDateRange from '../../components/coach-sessions/CoachSessionDateRange';
// Import the hook and the texts.
import { useCoachSessions } from '../../hooks/useCoachSessions';
import { coachSessionsText } from '../../data/coach/sessions';
import { t as tr } from '../../i18n/translate';

// 1-on-1 sessions of the coach: the upcoming and the past sessions with a search and filters, where the coach marks a session as completed or no-show after it has started, delays, moves or edits it, or cancels it.
export default function CoachSessionsPage() {
  // Read the texts of the header, the tabs and the states.
  const { header, tabs, search, filters, loadingLabel, errorMessage } = coachSessionsText;
  // Get the state and the actions of the sessions.
  const sessions = useCoachSessions();

  // Render the header, the tabs with the search and filters, the notice, the list of the open tab and the change drawer.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("1-on-1 Sessions")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-sessions-title" />
      <FilterToolbar
        leading={<AdminTabs tabs={tabs.items} active={sessions.tab} onChange={sessions.setTab} label={tabs.label} />}
        search={{ value: sessions.query, onChange: sessions.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[{ id: 'status', label: filters.statusName, value: sessions.status, onChange: sessions.setStatus, options: filters.statusOptions }]}
        panelExtra={<CoachSessionDateRange sessions={sessions} />}
        extraActiveCount={sessions.dateFilterCount}
        onResetExtra={sessions.clearDates}
      />
      <FormAlert status={sessions.notice.status} message={sessions.notice.message} />
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard role="tabpanel" id={`${sessions.tab}-panel`} aria-labelledby={`${sessions.tab}-tab`} className="flex flex-col gap-3">
          <AsyncState loading={sessions.loading} error={sessions.error} onRetry={sessions.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
            <CoachSessionList tab={sessions.tab} sessions={sessions} />
          </AsyncState>
        </PanelCard>
      </Reveal>
      {sessions.changeTarget && (
        <SessionChangeDrawer
          key={sessions.changeTarget.id}
          session={sessions.changeTarget}
          showTrainer={false}
          busy={sessions.changeBusy}
          error={sessions.changeError}
          fieldErrors={sessions.changeFieldErrors}
          onSave={sessions.saveChange}
          onClose={sessions.dismissChange}
        />
      )}
    </div>
  );
}
