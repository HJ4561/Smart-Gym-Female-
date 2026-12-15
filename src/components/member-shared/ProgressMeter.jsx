// Import the class merging helper.
import { cn } from '../../utils/cn';

// Thin horizontal progress bar built on the native progress element, so assistive technology reads its value.
export default function ProgressMeter({ value, label, onDark = false, className }) {
  // Render the bar; the meter classes are defined in the global stylesheet.
  return <progress className={cn('meter', onDark && 'meter-on-dark', className)} value={value} max={100} aria-label={label} />;
}
