// Import the router helper that reads the address query.
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the machine guide sections.
import StationLookupCard from '../../components/member-machines/StationLookupCard';
import ExercisePlayer from '../../components/member-machines/ExercisePlayer';
import MachineVideosCard from '../../components/member-machines/MachineVideosCard';
import MuscleSummary from '../../components/member-machines/MuscleSummary';
import TrainingTargetCard from '../../components/member-machines/TrainingTargetCard';
import ExerciseCatalog from '../../components/member-machines/ExerciseCatalog';
import RestTimerCard from '../../components/member-machines/RestTimerCard';
import SetLoggerCard from '../../components/member-machines/SetLoggerCard';
import CoachTipCard from '../../components/member-machines/CoachTipCard';
// Import hooks and texts.
import { useMachines } from '../../hooks/useMachines';
import { useMachineGuide } from '../../hooks/useMachineGuide';
import { useRestTimer } from '../../hooks/useRestTimer';
import { useActiveWorkout } from '../../hooks/useActiveWorkout';
import { machineGuideText } from '../../data/member/machineGuide';
import { t as tr } from '../../i18n/translate';

// Content of the page once the catalogue is loaded; it owns the selection state shared by the player, the catalogue and the set logger.
function MachineGuideContent({ machines, initialTag, initialMachine, activeWorkout }) {
  // Own the category filter and the selected exercise.
  const guide = useMachineGuide(machines);
  const { select } = guide;
  // Own the rest timer here, so logging a set can start the rest.
  const timer = useRestTimer(machineGuideText.timer.defaultSeconds);

  // Open the machine named in the address once, for example after a video was paid; an unknown machine leaves the guide as it is.
  useEffect(() => {
    if (!initialMachine) return;
    const match = machines.find((machine) => String(machine.id) === initialMachine);
    if (match) select(match);
    // The selection happens once for the machine of the address.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMachine, machines]);
  const { workout, reload, finish, finishing, finishError, finished } = activeWorkout;
  // A saved set reloads the workout and starts the rest, using the rest length of the machine when it has one.
  const handleLogged = () => {
    reload();
    timer.restart(guide.selected?.defaultRestSeconds);
  };
  const { finishedPrefix, finishedSetsSuffix, finishedTonnageSuffix } = machineGuideText.logger;

  // Render the lookup card, then the main column and the side column.
  return (
    <>
      <StationLookupCard onFound={guide.select} initialTag={initialTag} />
      <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <ExercisePlayer machine={guide.selected} />
          <MachineVideosCard machine={guide.selected} />
          <MuscleSummary machine={guide.selected} />
          <TrainingTargetCard machine={guide.selected} />
          <ExerciseCatalog machines={guide.visible} filters={guide.filters} group={guide.group} onGroupChange={guide.setGroup} selectedId={guide.selected?.id} onView={guide.select} />
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          <RestTimerCard timer={timer} />
          {/* Totals of the workout that was just finished, shown until the next set is logged. */}
          {finished && (
            <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
              {finishedPrefix} {finished.totalSets} {finishedSetsSuffix} · {finished.tonnageKg} {finishedTonnageSuffix}
            </p>
          )}
          <SetLoggerCard machine={guide.selected} workout={workout} onLogged={handleLogged} onFinish={finish} finishing={finishing} finishError={finishError} />
          <CoachTipCard />
        </div>
      </div>
    </>
  );
}

// Machine guide page: loads the catalogue and the workout in progress and assembles the sections only.
export default function MemberMachineGuidePage() {
  // Load the exercise library; a failure of the workout request never blocks the page.
  const { data, loading, error, reload } = useMachines();
  const activeWorkout = useActiveWorkout();
  // Read the QR tag that came with a scanned link.
  const [searchParams] = useSearchParams();
  const initialTag = searchParams.get('qr') ?? '';
  // Read the machine that a link names, for example the machine of a video that was just bought.
  const initialMachine = (searchParams.get('machine') ?? '').trim();
  const { header } = machineGuideText;

  // Render the header with the exercise count, then the content.
  return (
    <>
      <Seo title={tr("Machine Guide")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description}>
          {data && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold shadow-card">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
              {data.machines.length} {header.countSuffix}
            </span>
          )}
        </MemberPageHeader>
        <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={machineGuideText.loadingLabel} errorMessage={machineGuideText.errorMessage}>
          {data && <MachineGuideContent machines={data.machines} initialTag={initialTag} initialMachine={initialMachine} activeWorkout={activeWorkout} />}
        </AsyncState>
      </div>
    </>
  );
}
