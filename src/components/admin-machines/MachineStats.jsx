// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminMachinesText } from '../../data/admin/machines';
import { formatNumber } from '../../utils/formatNumber';

// Five compact tiles: size of the register, QR coverage, machines in service and the most used machine.
export default function MachineStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, total, withQr, needQr, offline, mostUsed } = adminMachinesText.stats;

  // Tiles in display order; the value of every tile comes from the backend.
  const tiles = [
    { ...total, value: stats.total },
    { ...withQr, value: stats.withQr },
    { ...needQr, value: stats.withoutQr },
    { ...offline, value: stats.offline },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} unit={tile.unit} className="h-full" />
        </Reveal>
      ))}
      <Reveal from="up" distance={30} duration={0.6} delay={tiles.length * 0.05} className="col-span-2 md:col-span-1">
        <StatCard
          tinted
          label={mostUsed.label}
          icon={mostUsed.icon}
          value={stats.topName || mostUsed.empty}
          caption={stats.topName ? `${formatNumber(stats.topCount)} ${mostUsed.scansSuffix}` : undefined}
          className="h-full bg-gold-soft/70"
        />
      </Reveal>
    </section>
  );
}
