// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import the texts.
import { machineGuideText } from '../../data/member/machineGuide';

// Strip with the primary muscle, the secondary muscles and the category of the selected exercise, and below them the compound marker and the QR tag of the machine.
export default function MuscleSummary({ machine }) {
  // Read the texts and the icon of the strip.
  const { icon: Icon, emptyText, primary, secondary, category, emptyValue, compoundLabel, qrTagLabel } = machineGuideText.muscles;
  // Build the three tiles from the selected exercise, or from placeholders when nothing is selected.
  const tiles = [
    { label: primary, value: machine?.primary || emptyValue },
    { label: secondary, value: machine?.secondary || emptyValue },
    { label: category, value: machine?.categoryLabel || emptyValue },
  ];

  // Render the icon with a hint on the left and the tiles on the right, then the compound marker and the QR tag.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-lg text-gold-dark">
              <Icon />
            </span>
            <p className="text-[11px] leading-relaxed text-muted">{machine ? machine.summary : emptyText}</p>
          </div>
          <dl className="grid grid-cols-3 gap-1.5 sm:w-auto sm:min-w-72">
            {tiles.map((tile) => (
              <div key={tile.label} className="min-w-0 rounded-xl bg-alabaster px-2 py-1.5 text-center">
                <dt className="text-[9px] font-bold uppercase tracking-wider text-muted">{tile.label}</dt>
                <dd className="mt-0.5 text-[11px] font-bold leading-tight">{tile.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* Compound marker and the tag printed on the machine; the row appears only when one of them is known. */}
        {machine && (machine.isCompound || machine.qrTag) && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-charcoal/10 pt-2 text-[10px] font-bold uppercase tracking-wider text-muted">
            {machine.isCompound ? (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-gold" />
                {compoundLabel}
              </span>
            ) : (
              <span />
            )}
            {machine.qrTag && (
              <span className="inline-flex items-center gap-1.5">
                {qrTagLabel}
                <span className="rounded-md bg-alabaster px-1.5 py-0.5 font-mono text-[10px] normal-case tracking-normal text-charcoal">{machine.qrTag}</span>
              </span>
            )}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
