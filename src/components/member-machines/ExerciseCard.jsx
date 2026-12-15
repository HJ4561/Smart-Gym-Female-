// Import shared pieces.
import SmartImage from '../ui/SmartImage';
import Button from '../ui/Button';
// Import the texts and the class merging helper.
import { machineGuideText } from '../../data/member/machineGuide';
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// One exercise of the catalogue: placeholder tile, code, name, category and trained muscle, and a view button.
export default function ExerciseCard({ machine, selected, onView }) {
  // Read the label and the icon of the view button.
  const { viewLabel, viewIcon: ViewIcon } = machineGuideText.catalog;

  // Render the card; the selected card gets a gold outline.
  return (
    <article className={cn('flex min-w-0 flex-col gap-2 rounded-2xl bg-alabaster p-2.5 transition-shadow hover:shadow-card-hover', selected && 'ring-2 ring-gold')}>
      <div className="aspect-[16/9] overflow-hidden rounded-xl">
        <SmartImage src={machine.image} alt={tr(`${machine.name} machine`)} />
      </div>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xs font-extrabold sm:text-sm">{machine.name}</h3>
        {/* The code badge is left out when the exercise has neither a machine code nor a tag. */}
        {machine.code && <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-[9px] font-bold text-muted">#{machine.code}</span>}
      </div>
      <p className="text-[10px] leading-snug text-muted sm:text-[11px]">{machine.summary}</p>
      <Button type="button" variant="light" size="xs" onClick={() => onView(machine)} aria-pressed={selected} icon={<ViewIcon aria-hidden="true" />} className="ml-auto">
        {viewLabel}
      </Button>
    </article>
  );
}
