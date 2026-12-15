// Import React helpers.
import { useMemo, useState } from 'react';
// Import the filter builder.
import { buildCategoryFilters } from '../utils/buildExerciseModel';

// Own the selection state of the machine guide: the chosen category filter and the selected machine.
export function useMachineGuide(machines) {
  // Selected category filter chip.
  const [group, setGroup] = useState('all');
  // The selected machine object, or null; an exercise found by its QR tag is shown even when the loaded list does not contain it.
  const [selected, setSelected] = useState(null);

  // Filter chips built from the categories of the loaded exercises.
  const filters = useMemo(() => buildCategoryFilters(machines), [machines]);

  // Machines that belong to the selected category.
  const visible = useMemo(
    () => (group === 'all' ? machines : machines.filter((machine) => machine.category === group)),
    [machines, group],
  );

  // Select a machine and bring the player panel into view so the member sees the result of the click.
  const select = (machine) => {
    setSelected(machine);
    document.getElementById('exercise-player')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };

  // Expose the state and the actions.
  return { group, setGroup, filters, visible, selected, select };
}
