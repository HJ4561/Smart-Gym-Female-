// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import the texts.
import { nutritionClientsText } from '../../data/nutritionPortal/clients';

// A figure against its target, such as "63 / 3000"; without a target only the figure is shown.
const against = (value, target) => (target === null ? String(value) : `${value} / ${target}`);

// Four tiles above the sections of a client: the days with a logged meal and the averages of calories, protein and water against the targets of the newest plan.
export default function ClientStats({ summary }) {
  // Read the texts of the tiles.
  const { label, daysLogged, calories, protein, water } = nutritionClientsText.detail.stats;
  const tiles = [
    { key: 'days', label: daysLogged.label(summary.daysWindow), icon: daysLogged.icon, value: summary.daysLogged },
    { key: 'calories', label: calories.label, icon: calories.icon, value: against(summary.averageCalories, summary.targetCalories) },
    { key: 'protein', label: protein.label, icon: protein.icon, value: against(summary.averageProtein, summary.targetProtein) },
    { key: 'water', label: water.label, icon: water.icon, value: summary.averageWater },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-4">
      {tiles.map((tile, index) => (
        <Reveal key={tile.key} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
