// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import Reveal from '../../components/ui/Reveal';
import PanelCard from '../../components/member-shared/PanelCard';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the timetable sections shared with the admin area.
import ClassStats from '../../components/admin-classes/ClassStats';
import TimetableToolbar from '../../components/admin-classes/TimetableToolbar';
import TimetableGrid from '../../components/admin-classes/TimetableGrid';
import DayAgenda from '../../components/admin-classes/DayAgenda';
import ClassRoster from '../../components/admin-classes/ClassRoster';
// Import the hook and the texts.
import { useClassTimetable } from '../../hooks/useClassTimetable';
import { adminClassesText } from '../../data/admin/classes';
import { deskPagesText } from '../../data/desk/pages';
import { t as tr } from '../../i18n/translate';

// Weekly class timetable of the front desk: the same statistics, grid and rosters as the admin area, without any control that changes a class or its members.
export default function DeskClassesPage() {
  // Read the texts of the header and the states.
  const { loadingLabel, errorMessage, schedule, header: sharedHeader } = adminClassesText;
  const { classes: header } = deskPagesText;
  const { downloadIcon: DownloadIcon } = sharedHeader;
  // Get the state and actions of the timetable in its read-only form.
  const timetable = useClassTimetable({ readOnly: true });
  const { roster } = timetable;

  // Render the header, the tiles, the open roster and the schedule.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Classes")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="desk-classes-title" className="print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-card">
            <input type="checkbox" checked={timetable.showPaused} onChange={(event) => timetable.setShowPaused(event.target.checked)} className="size-3.5 accent-gold" />
            {sharedHeader.showPausedLabel}
          </label>
          <Button type="button" variant="light" size="sm" onClick={() => window.print()} icon={<DownloadIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {sharedHeader.downloadLabel}
          </Button>
        </div>
      </MemberPageHeader>
      <AsyncState loading={timetable.statsLoading} error={timetable.statsError} onRetry={timetable.reloadStats} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {timetable.stats && <ClassStats stats={timetable.stats} />}
      </AsyncState>
      {roster && <ClassRoster key={roster.id} item={roster} readOnly onClose={timetable.closeRoster} onChanged={timetable.handleRosterChanged} />}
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
