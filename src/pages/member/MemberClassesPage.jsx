// Import the router link.
import { Link } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Reveal from '../../components/ui/Reveal';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
// Import the class sections.
import ClassSummaryTiles from '../../components/member-classes/ClassSummaryTiles';
import MyClassesStrip from '../../components/member-classes/MyClassesStrip';
import ClassToolbar from '../../components/member-classes/ClassToolbar';
import ClassDayTabs from '../../components/member-classes/ClassDayTabs';
import ClassCard from '../../components/member-classes/ClassCard';
// Import the route constants, the hook, the texts and the class merging helper.
import { MEMBER_ROUTES } from '../../constants/routes';
import { useMemberClasses } from '../../hooks/useMemberClasses';
import { classesText } from '../../data/member/classes';
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Weekly classes page: loads the timetable and assembles the sections only.
export default function MemberClassesPage() {
  // Load the timetable and own the selected day and the booking flows.
  const classes = useMemberClasses();
  const { header, notice: noticeText } = classesText;
  const { notice } = classes;
  const NoticeIcon = notice?.status === 'error' ? noticeText.errorIcon : noticeText.successIcon;
  // Without any class in the week the page shows one empty text instead of seven empty days.
  const weekIsEmpty = classes.summary.total === 0;

  // Render the header, the notice, the tiles, the day chips, the classes and the footnote.
  return (
    <>
      <Seo title={tr("Classes")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} />
        <AsyncState loading={classes.loading} error={classes.error} onRetry={classes.reload} loadingLabel={classesText.loadingLabel} errorMessage={classesText.errorMessage}>
          {/* Result of the last booking or cancel request. */}
          {notice && (
            <p role={notice.status === 'error' ? 'alert' : 'status'} className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl p-2.5 text-[11px] font-semibold', notice.status === 'error' ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700')}>
              <NoticeIcon aria-hidden="true" className="size-4 shrink-0" />
              <span>{notice.message}</span>
              {classes.membershipBlocked && (
                <Link to={MEMBER_ROUTES.PROFILE} className="font-bold text-gold-deep underline">
                  {noticeText.membershipLinkLabel}
                </Link>
              )}
            </p>
          )}
          <ClassSummaryTiles summary={classes.summary} />
          <MyClassesStrip items={classes.myClasses} days={classes.days} />
          <ClassToolbar classes={classes} />
          <ClassDayTabs days={classes.days} counts={classes.counts} selected={classes.selectedDay} onSelect={classes.selectDay} />
          <AsyncState loading={classes.listLoading} error={classes.listError} onRetry={classes.reloadList} loadingLabel={classesText.loadingLabel} errorMessage={classesText.errorMessage}>
            {classes.visible.length === 0 ? (
              <PanelCard className="p-8 text-center text-[11px] text-muted sm:text-xs">{weekIsEmpty ? classesText.emptyWeek : classes.filtering && classes.counts.every((count) => count === 0) ? classesText.emptyMatch : classesText.emptyDay}</PanelCard>
            ) : (
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {classes.visible.map((item) => (
                  <Reveal key={item.id} as="li" from="up" distance={30} duration={0.5} className="min-w-0">
                    <ClassCard
                      item={item}
                      running={classes.busyId === item.id}
                      disabled={classes.busyId !== null}
                      confirming={classes.confirmId === item.id}
                      confirmingDate={classes.confirmSession?.classId === item.id ? classes.confirmSession.date : null}
                      onBook={classes.book}
                      onAskCancel={classes.askCancel}
                      onKeep={classes.keepSpot}
                      onCancel={classes.cancel}
                      onAskCancelSession={classes.askCancelSession}
                      onKeepSession={classes.keepSession}
                      onCancelSession={classes.cancelSession}
                    />
                  </Reveal>
                ))}
              </ul>
            )}
          </AsyncState>
          <p className="text-[10px] text-muted sm:text-[11px]">{classesText.footnote}</p>
        </AsyncState>
      </div>
    </>
  );
}
