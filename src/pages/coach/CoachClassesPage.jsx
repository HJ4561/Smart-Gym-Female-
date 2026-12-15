// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import FilterToolbar from '../../components/ui/FilterToolbar';
import Reveal from '../../components/ui/Reveal';
// Import the row, the side panel, the hook, the texts and the scopes.
import CoachClassRow from '../../components/coach-classes/CoachClassRow';
import CoachClassComposer from '../../components/coach-classes/CoachClassComposer';
import { useCoachClasses } from '../../hooks/useCoachClasses';
import { COACH_CLASS_SCOPES } from '../../utils/buildCoachClassModel';
import { coachClassesText } from '../../data/coach/classes';
import { t as tr } from '../../i18n/translate';

// Classes of the coach: the upcoming and past tabs, the search and the category filter, one row per class that opens to show its dates, posts and roster,
// and a side panel that sends the class a message or a video for one date or for every week. The gym sets times, rooms and prices.
export default function CoachClassesPage() {
  // Read the texts of the header, the tabs and the states.
  const { header, tabs, search, filters, row, loadingLabel, errorMessage, emptyMessages, noMatchMessage } = coachClassesText;
  const classes = useCoachClasses();

  // Render the header, the tabs with the search, the notice, the rows and the side panel.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("My Classes")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-classes-title" />
      <FilterToolbar
        leading={<AdminTabs tabs={COACH_CLASS_SCOPES.map((scope) => ({ id: scope.id, label: tabs.labels[scope.id] }))} active={classes.scope} onChange={classes.setScope} label={tabs.label} />}
        search={{ value: classes.query, onChange: classes.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[{ id: 'category', label: filters.category.label, value: classes.category, onChange: classes.setCategory, options: classes.categoryOptions }]}
      />
      <FormAlert status={classes.notice.status} message={classes.notice.message} />
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard className="flex flex-col gap-3">
          <div role="tabpanel" id={`${classes.scope}-panel`} aria-labelledby={`${classes.scope}-tab`}>
            <AsyncState
              loading={classes.loading}
              error={classes.error}
              empty={classes.classes.length === 0}
              onRetry={classes.reload}
              loadingLabel={loadingLabel}
              errorMessage={errorMessage}
              emptyMessage={classes.searching ? noMatchMessage : emptyMessages[classes.scope]}
            >
              <ul aria-label={row.listLabel} className="flex flex-col gap-1.5">
                {classes.classes.map((model) => (
                  <CoachClassRow key={model.item.id} model={model} scope={classes.scope} open={classes.openId === model.item.id} onToggle={() => classes.toggle(model.item.id)} remove={classes.remove} onSend={classes.openComposer} />
                ))}
              </ul>
            </AsyncState>
          </div>
        </PanelCard>
      </Reveal>
      {classes.composer && <CoachClassComposer target={classes.composer} busy={classes.sending} error={classes.sendError} fieldErrors={classes.sendFieldErrors} onSubmit={classes.send} onCancel={classes.closeComposer} />}
    </div>
  );
}
