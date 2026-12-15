// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import the texts.
import { machineGuideText } from '../../data/member/machineGuide';

// Card with the recommended weight, the target intensity and the cadence of the selected exercise, and its setup note.
// Nothing is shown until an exercise is selected; a target that the backend does not send is printed as a dash.
export default function TrainingTargetCard({ machine }) {
  // Read the texts and the icon of the card.
  const { icon: Icon, eyebrow, title, recommended, weightUnit, intensity, cadence, emptyValue } = machineGuideText.targets;

  // Nothing to show without a selected exercise.
  if (!machine) return null;

  // The three tiles of the card; the weight carries its unit.
  const tiles = [
    { label: recommended, value: machine.recommendedWeightKg ? `${machine.recommendedWeightKg} ${weightUnit}` : emptyValue },
    { label: intensity, value: machine.targetIntensity || emptyValue },
    { label: cadence, value: machine.cadence || emptyValue },
  ];

  // Render the heading, the tiles and the setup note.
  return (
    <Reveal from="left" distance={50} duration={0.7}>
      <PanelCard as="section" aria-label={title} className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-lg text-gold-dark">
            <Icon />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
          </div>
        </div>
        <dl className="grid grid-cols-3 gap-1.5">
          {tiles.map((tile) => (
            <div key={tile.label} className="min-w-0 rounded-xl bg-alabaster px-2 py-1.5 text-center">
              <dt className="text-[9px] font-bold uppercase tracking-wider text-muted">{tile.label}</dt>
              <dd className="mt-0.5 break-words text-[11px] font-bold leading-tight sm:text-xs">{tile.value}</dd>
            </div>
          ))}
        </dl>
        {machine.setupInstructions && <p className="text-[11px] leading-relaxed text-muted sm:text-xs">{machine.setupInstructions}</p>}
      </PanelCard>
    </Reveal>
  );
}
