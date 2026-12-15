// Import shared pieces.
import Reveal from '../ui/Reveal';
import FilterToolbar from '../ui/FilterToolbar';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import ExerciseCard from './ExerciseCard';
// Import the texts.
import { machineGuideText } from '../../data/member/machineGuide';
import { chipOptions } from '../../utils/filterOptions';

// Catalogue of all exercises with a category filter; every card opens the exercise in the player.
export default function ExerciseCatalog({ machines, filters, group, onGroupChange, selectedId, onView }) {
  // Read the texts of the catalogue.
  const { title, badge, filterName, emptyMessage } = machineGuideText.catalog;

  // Render the header with the category filter and the grid of cards.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-extrabold sm:text-lg">
              {title} ({machines.length})
            </h2>
            <StatusPill tone="neutral">{badge}</StatusPill>
          </div>
          {/* The filter is hidden when there is nothing to filter. */}
          {filters.length > 1 && <FilterToolbar look="member" filters={[{ id: 'category', label: filterName, value: group, onChange: onGroupChange, options: chipOptions(filters) }]} />}
        </div>

        {machines.length === 0 ? (
          <p className="p-4 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-2">
            {machines.map((machine) => (
              <ExerciseCard key={machine.id} machine={machine} selected={machine.id === selectedId} onView={onView} />
            ))}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
