// Import the responsive container of the chart library.
import { ResponsiveContainer } from 'recharts';
// Import the class merging helper.
import { cn } from '../../utils/cn';

// Size used for the first paint, before the container has been measured in the browser.
const INITIAL_SIZE = { width: 320, height: 180 };

// Frame shared by every chart: it carries the text alternative, gives the chart a height from its classes and makes the chart follow the width of its card.
export default function ChartCanvas({ label, className, children }) {
  // Render the labelled frame around the responsive chart.
  return (
    <div role="img" aria-label={label} className={cn('w-full', className)}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={INITIAL_SIZE}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}
