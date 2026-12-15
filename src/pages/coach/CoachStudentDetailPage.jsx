// Import React helpers and the router helpers.
import { useState } from 'react';
import { useParams } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import Reveal from '../../components/ui/Reveal';
import AdminTabs from '../../components/admin-shared/AdminTabs';
// Import the sections of the student.
import StudentStatTiles from '../../components/coach-students/StudentStatTiles';
import StudentCourseProgressCard from '../../components/coach-students/StudentCourseProgressCard';
import StudentSessionsCard from '../../components/coach-students/StudentSessionsCard';
import StudentRecordsCard from '../../components/coach-students/StudentRecordsCard';
import StudentWorkoutsCard from '../../components/coach-students/StudentWorkoutsCard';
import StudentClassesCard from '../../components/coach-students/StudentClassesCard';
// Import the hook, the constants, the texts and the helpers.
import { useCoachStudent } from '../../hooks/useCoachStudent';
import { COACH_ROUTES } from '../../constants/routes';
import { coachStudentDetailText } from '../../data/coach/studentDetail';
import { formatIsoDay } from '../../utils/formatIsoDay';
import { humanizeCode } from '../../utils/humanizeCode';

// Page of one student of the coach in two tabs: "Overview" with the figures, the membership, the course progress and the 1-on-1 sessions, and "Training" with the personal records, the recent workouts and the classes.
export default function CoachStudentDetailPage() {
  // Read the texts of the page and the identifier of the member from the address.
  const { loadingLabel, errorMessage, notFound, backLabel, memberSince, tabs, membershipLine } = coachStudentDetailText;
  const { memberId } = useParams();
  const state = useCoachStudent(memberId);
  const [tab, setTab] = useState('overview');
  const { student } = state;

  // Line under the name: email, phone and the day of joining, without the parts that are missing.
  const contactLine = student ? [student.member.email, student.member.phone, formatIsoDay(student.member.joinedAt) ? memberSince(formatIsoDay(student.member.joinedAt)) : ''].filter(Boolean).join(' · ') : '';
  // Line under the figures: the status of the membership, its end and the days left.
  const { membership } = student ?? {};
  const endDay = membership ? formatIsoDay(membership.endsAt) : '';
  const planLine = membership
    ? [humanizeCode(membership.status).toLowerCase(), endDay ? `${membershipLine.until(endDay)}${membership.daysLeft === null ? '' : ` ${membershipLine.daysLeft(membership.daysLeft)}`}` : ''].filter(Boolean).join(' · ')
    : '';

  // Render the header, the tabs and the panel of the open tab; an unknown member shows the not-found message.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={student?.member.name || backLabel} noindex />
      {state.isNotFound ? (
        <>
          <div>
            <Button to={COACH_ROUTES.STUDENTS} variant="soft" size="sm">
              {backLabel}
            </Button>
          </div>
          <p role="alert" className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">
            {notFound}
          </p>
        </>
      ) : (
        <AsyncState loading={state.loading} error={state.error} onRetry={state.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
          {student && (
            <>
              <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <Reveal from="left" distance={40} duration={0.6} className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <h1 className="text-lg font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-xl">{student.member.name}</h1>
                  {contactLine && <p className="text-[11px] leading-snug text-muted [overflow-wrap:anywhere] sm:text-xs">{contactLine}</p>}
                </Reveal>
                <Button to={COACH_ROUTES.STUDENTS} variant="soft" size="sm" className="w-fit">
                  {backLabel}
                </Button>
              </header>
              <AdminTabs
                tabs={[
                  { id: 'overview', label: tabs.overview },
                  { id: 'training', label: tabs.training },
                ]}
                active={tab}
                onChange={setTab}
                label={tabs.label}
              />
              <div role="tabpanel" id={`${tab}-panel`} aria-labelledby={`${tab}-tab`} className="flex flex-col gap-2.5 sm:gap-3">
                {tab === 'overview' ? (
                  <>
                    <StudentStatTiles insights={student.insights} membership={student.membership} />
                    {planLine && <p className="text-[11px] text-muted sm:text-xs">{planLine}</p>}
                    {student.courses.length > 0 && <StudentCourseProgressCard courses={student.courses} />}
                    <StudentSessionsCard sessions={student.sessions} />
                  </>
                ) : (
                  <>
                    <div className="grid gap-2.5 sm:gap-3 lg:grid-cols-2">
                      <StudentRecordsCard records={student.records} />
                      <StudentWorkoutsCard workouts={student.workouts} />
                    </div>
                    <StudentClassesCard classes={student.classes} />
                  </>
                )}
              </div>
            </>
          )}
        </AsyncState>
      )}
    </div>
  );
}
