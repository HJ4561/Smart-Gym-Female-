// Import texts and helpers.
import { coachVideosText } from '../../data/coach/videos';
import { adminMachinesText } from '../../data/admin/machines';
import { cn } from '../../utils/cn';

// Three cards that choose who can watch a video: basic, advanced or premium.
// "locked" freezes the choice once members have bought the video, and a note says why.
export default function CoachVideoTierPicker({ value, disabled, locked, onChange }) {
  // Read the texts and the levels of the picker.
  const { form } = coachVideosText;
  const tiers = adminMachinesText.videos.tiers.map((item) => item.value);

  // Render the radio cards and the note.
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
      <p id="coach-video-tier-label" className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
        {form.tiersLabel}
      </p>
      <div role="radiogroup" aria-labelledby="coach-video-tier-label" className="grid gap-1.5 sm:grid-cols-3">
        {tiers.map((tier) => {
          const selected = value === tier;
          return (
            <button
              key={tier}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled || locked}
              onClick={() => onChange(tier)}
              className={cn(
                'flex flex-col gap-0.5 rounded-xl border px-2.5 py-2 text-left text-[11px] transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                selected ? 'border-gold bg-gold-soft/60' : 'border-gold-soft bg-white hover:bg-gold-soft/40',
              )}
            >
              <span className="text-[10.5px] font-extrabold uppercase tracking-wider">{form.tiers[tier].label}</span>
              <span className="text-muted">{form.tiers[tier].hint}</span>
            </button>
          );
        })}
      </div>
      {locked && <p className="text-[10.5px] text-muted">{form.tierLocked}</p>}
    </div>
  );
}
