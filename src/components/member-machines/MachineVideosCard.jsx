// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import MachineVideoRow from './MachineVideoRow';
// Import the hook and the texts.
import { useMachineVideos } from '../../hooks/useMachineVideos';
import { machineGuideText } from '../../data/member/machineGuide';

// Card under the exercise player with every video of the selected machine and the plan of the member.
// A failure to load the videos shows its own error state and never blocks the rest of the guide.
export default function MachineVideosCard({ machine }) {
  // Read the texts and the icon of the card.
  const { icon: Icon, title, planLine, empty, loadingLabel, errorMessage } = machineGuideText.videos;
  // Load the videos of the selected machine.
  const videos = useMachineVideos(machine?.id);

  // Nothing is shown until a machine is selected.
  if (!machine) return null;
  const { data } = videos;

  // Render the heading, the plan line and the list.
  return (
    <Reveal from="left" distance={50} duration={0.7}>
      <PanelCard as="section" aria-label={title} className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-lg text-gold-dark">
            <Icon />
          </span>
          <div className="min-w-0 leading-tight">
            <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
            {data && (data.plan || data.planIncludes.length > 0) && <p className="text-[11px] text-muted">{planLine(data.plan, data.planIncludes.join(', '))}</p>}
          </div>
        </div>
        <AsyncState loading={videos.status === 'loading'} error={videos.status === 'error' ? new Error('videos') : null} onRetry={videos.reload} loadingLabel={loadingLabel} errorMessage={errorMessage} empty={videos.status === 'ready' && (data?.videos.length ?? 0) === 0} emptyMessage={empty}>
          <ul className="flex flex-col gap-1.5">{data?.videos.map((video) => <MachineVideoRow key={video.id} video={video} />)}</ul>
        </AsyncState>
      </PanelCard>
    </Reveal>
  );
}
