// Import React state.
import { useState } from 'react';
// Import shared pieces.
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import the hook and the texts.
import { useCoachMachineSearch } from '../../hooks/useCoachMachineSearch';
import { coachVideosText } from '../../data/coach/videos';

// Picker of the machine of a new video: a search box with the first matching machines as rows, and a chip with the chosen machine that can be cleared.
// "machine" is the chosen machine or null; "onChange" receives the picked machine, or null when the choice is cleared.
export default function CoachMachinePicker({ machine, error, disabled, onChange }) {
  // Read the texts of the picker.
  const { form, picker } = coachVideosText;
  // The typed text and the machines that match it.
  const [query, setQuery] = useState('');
  const search = useCoachMachineSearch(query);

  // The chosen machine is shown as a chip with a button that clears it.
  if (machine) {
    return (
      <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{form.fields.machine}</p>
        <div className="flex items-center justify-between gap-2 rounded-md bg-gold-soft/60 px-3 py-1.5 text-xs">
          <span className="min-w-0 break-words font-bold">{picker.option(machine.name, machine.code)}</span>
          <button type="button" disabled={disabled} onClick={() => onChange(null)} className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50">
            {picker.changeLabel}
          </button>
        </div>
      </div>
    );
  }

  // Render the search box and the result rows.
  return (
    <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
      <AdminField id="coach-video-machine" rule="choice" label={form.fields.machine} required error={error}>
        <input type="search" autoComplete="off" maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={picker.placeholder} disabled={disabled} className={adminControlClass} />
      </AdminField>
      <div aria-live="polite" className="flex flex-col gap-1">
        {search.loading && <p className="text-[11px] text-muted">{picker.loading}</p>}
        {search.failed && <p className="text-[11px] text-red-600">{picker.failed}</p>}
        {!search.loading && !search.failed && search.machines.length === 0 && <p className="text-[11px] text-muted">{picker.none}</p>}
        {!search.loading && search.machines.length > 0 && (
          <>
            <p className="text-[10px] text-muted">{picker.choose}</p>
            <ul aria-label={picker.resultsLabel} className="flex max-h-40 flex-col gap-1 overflow-y-auto">
              {search.machines.map((item) => (
                <li key={item.id}>
                  <button type="button" disabled={disabled} onClick={() => onChange(item)} className="flex w-full items-center justify-between gap-2 rounded-xl bg-alabaster/70 px-2.5 py-1.5 text-left text-[11px] transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50">
                    <span className="min-w-0 break-words font-bold">{picker.option(item.name, item.code)}</span>
                    <span className="shrink-0 text-muted">{picker.videos(item.videoCount)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
