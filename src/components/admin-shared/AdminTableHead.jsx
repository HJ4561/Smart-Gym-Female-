// Import the class merging helper.
import { cn } from '../../utils/cn';
// Import the shared table styles.
import { tableHeadRowClass } from '../../constants/tableStyles';

// Header row of an admin table with rounded ends; a column can be hidden on smaller screens and aligned to the right.
export default function AdminTableHead({ columns }) {
  // Render one header cell per column; the first and last cells round the ends of the bar.
  return (
    <thead>
      <tr className={tableHeadRowClass}>
        {columns.map((column, index) => (
          <th
            key={column.label}
            scope="col"
            className={cn('px-2 py-1.5', index === 0 && 'rounded-l-md pl-3', index === columns.length - 1 && 'rounded-r-md pr-3', column.align === 'right' && 'text-right', column.className)}
          >
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}
