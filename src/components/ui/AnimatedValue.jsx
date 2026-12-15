// Import the React hook that holds a reference to an element.
import { useRef } from 'react';
// Import the hook that reports when an element is on the screen.
import { useInView } from 'motion/react';
// Import the counting number and the motion switches.
import CountUp from './CountUp';
import { motionSettings } from '../../config/motionConfig';

// Duration of the count, in milliseconds.
const COUNT_DURATION = 900;

// Show a statistic that counts up the first time it is on the screen; a value that is not text or a number, and every value while counting is switched off, is shown as it is.
export default function AnimatedValue({ value, className }) {
  // Reference of the element that is watched.
  const ref = useRef(null);
  // True once the element has been on the screen.
  const visible = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });

  // Plain values are rendered without any counting.
  if (!motionSettings.countUp || (typeof value !== 'string' && typeof value !== 'number')) return <span className={className}>{value}</span>;

  // Count from zero to the value once it is visible.
  return (
    <span ref={ref} className={className}>
      <CountUp value={String(value)} active={visible} duration={COUNT_DURATION} />
    </span>
  );
}
