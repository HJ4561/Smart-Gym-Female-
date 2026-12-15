// Import the dropdown arrow.
import { MdExpandMore } from 'react-icons/md';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Rounded dropdown with an optional icon and a text prefix in front of the selected option.
export default function PillSelect({ value, onChange, options, label, prefix, icon: Icon, className }) {
  // Render a native select so keyboard and screen reader behaviour comes for free.
  return (
    <label className={cn('relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white pl-3 pr-8 text-xs font-semibold shadow-card', className)}>
      {Icon && <Icon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />}
      {prefix && <span className="text-muted">{prefix}</span>}
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} className="min-w-0 appearance-none bg-transparent pr-1 font-bold focus:outline-none">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <MdExpandMore aria-hidden="true" className="pointer-events-none absolute right-2 size-4 text-muted" />
    </label>
  );
}
