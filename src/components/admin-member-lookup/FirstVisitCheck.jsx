// Import texts.
import { adminMemberLookupText } from '../../data/admin/memberLookup';

// One checkbox row of the first-visit check.
function CheckRow({ icon: Icon, label, checked, disabled, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold shadow-card has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-4 shrink-0 cursor-pointer accent-gold" />
      <Icon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />
      {label}
    </label>
  );
}

// Card shown on the first visit of a member: the desk looks at the Iqama card and at the face and confirms both before the check-in unlocks.
export default function FirstVisitCheck({ firstVisit, disabled }) {
  // Read the texts and icons of the card.
  const { label, icon: Icon, description, iqamaLabel, iqamaIcon, faceLabel, faceIcon } = adminMemberLookupText.firstVisit;
  const { ticks, setTick } = firstVisit;

  // Render the heading, the explanation and the two ticks.
  return (
    <section aria-label={label} className="flex flex-col gap-2 rounded-xl bg-amber-50 p-3">
      <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider text-amber-700">
        <Icon aria-hidden="true" className="size-4" />
        {label}
      </p>
      <p className="text-[11px] leading-relaxed text-muted">{description}</p>
      <div className="flex flex-col gap-1.5">
        <CheckRow icon={iqamaIcon} label={iqamaLabel} checked={ticks.iqama} disabled={disabled} onChange={(value) => setTick('iqama', value)} />
        <CheckRow icon={faceIcon} label={faceLabel} checked={ticks.photo} disabled={disabled} onChange={(value) => setTick('photo', value)} />
      </div>
    </section>
  );
}
