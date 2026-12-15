// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import Reveal from '../../components/ui/Reveal';
import PanelCard from '../../components/member-shared/PanelCard';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the classes sections.
import ClassStats from '../../components/admin-classes/ClassStats';
import TimetableToolbar from '../../components/admin-classes/TimetableToolbar';
import TimetableGrid from '../../components/admin-classes/TimetableGrid';
import DayAgenda from '../../components/admin-classes/DayAgenda';
import ClassForm from '../../components/admin-classes/ClassForm';
import ClassRoster from '../../components/admin-classes/ClassRoster';
// Import the hook and the texts.
import { useClassTimetable } from '../../hooks/useClassTimetable';
import { adminClassesText } from '../../data/admin/classes';
import { t as tr } from '../../i18n/translate';

// Weekly class timetable: statistics, the grid of the repeating week, the class form and the roster dialog of a class.
export default function AdminClassesPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage, schedule } = adminClassesText;
  const { downloadIcon: DownloadIcon, addIcon: AddIcon } = header;
  // Get the state and actions of the timetable.
  const timetable = useClassTimetable();
  const { form, roster } = timetable;
  // The class of the open form as the list shows it now, so the heading follows the members that were removed from the roster.
  const formItem = form?.item ? (timetable.classes.find((entry) => entry.id === form.item.id) ?? form.item) : null;

  // Render the header, the tiles, the notice, the open panel and the schedule.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Classes")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-classes-title" className="print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-card">
            <input type="checkbox" checked={timetable.showPaused} onChange={(event) => timetable.setShowPaused(event.target.checked)} className="size-3.5 accent-gold" />
            {header.showPausedLabel}
          </label>
          <Button type="button" variant="light" size="sm" onClick={() => window.print()} icon={<DownloadIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {header.downloadLabel}
          </Button>
          <Button type="button" size="sm" onClick={() => timetable.openAdd()} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {header.addLabel}
          </Button>
        </div>
      </MemberPageHeader>
      <AsyncState loading={timetable.statsLoading} error={timetable.statsError} onRetry={timetable.reloadStats} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {timetable.stats && <ClassStats stats={timetable.stats} />}
      </AsyncState>
      <FormAlert status={timetable.notice.status} message={timetable.notice.message} className="print:hidden" />
      {form && (
        <div className="print:hidden">
          <ClassForm
            key={`${form.mode}-${form.item?.id ?? 'new'}-${form.prefill?.dayOfWeek ?? ''}-${form.prefill?.startTime ?? ''}`}
            mode={form.mode}
            item={formItem}
            prefill={form.prefill}
            categoryOptions={timetable.categoryOptions}
            levelOptions={timetable.levelOptions}
            trainers={timetable.trainers}
            busy={timetable.formBusy}
            error={timetable.formError}
            fieldErrors={timetable.formFieldErrors}
            deleteOpen={timetable.deleteOpen}
            deleteBusy={timetable.deleteBusy}
            onSubmit={timetable.saveClass}
            onCancel={timetable.closeForm}
            onRequestDelete={timetable.requestDelete}
            onCancelDelete={timetable.cancelDelete}
            onConfirmDelete={timetable.confirmDelete}
            onRosterChanged={timetable.handleRosterChanged}
          />
        </div>
      )}
      {roster && <ClassRoster key={roster.id} item={roster} onClose={timetable.closeRoster} onChanged={timetable.handleRosterChanged} />}
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard className="flex flex-col gap-3">
          <TimetableToolbar timetable={timetable} />
          <AsyncState loading={timetable.listLoading} error={timetable.listError} onRetry={timetable.reloadList} loadingLabel={loadingLabel} errorMessage={errorMessage}>
            {timetable.visible.length === 0 ? (
              <p className="p-6 text-center text-[11px] text-muted sm:text-xs">{schedule.emptyWeek}</p>
            ) : (
              <>
                <TimetableGrid timetable={timetable} />
                <DayAgenda timetable={timetable} />
              </>
            )}
          </AsyncState>
        </PanelCard>
      </Reveal>
    </div>
  );
}
