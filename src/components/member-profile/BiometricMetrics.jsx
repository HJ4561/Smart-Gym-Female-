// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { profileText } from '../../data/member/profile';
import { formatDate } from '../../utils/formatDate';
import { formatKg } from '../../utils/formatKg';
import { formatPrice } from '../../utils/formatPrice';
import { cn } from '../../utils/cn';
import { t as tr } from '../../i18n/translate';

// Compact number such as "126K" for the lifetime tonnage.
const compact = (value) => (value >= 1000 ? `${Math.round(value / 1000)}K` : formatPrice(value));

// Caption of a value that is compared with the first scan: the signed change with a trend icon, or a note when nothing changed.
// A change is "favourable" when it moves in the direction that is good for the member.
function ChangeCaption({ change, unit, favourableWhen, sinceText }) {
  const { trendUpIcon: UpIcon, trendDownIcon: DownIcon, noChange } = profileText.metrics;
  // A change of zero shows a quiet note instead of a number.
  if (change === 0) {
    return (
      <span className="inline-flex items-center gap-1">
        <span className="font-bold text-muted">{noChange}</span> {sinceText}
      </span>
    );
  }
  const rose = change > 0;
  const TrendIcon = rose ? UpIcon : DownIcon;
  const favourable = (favourableWhen === 'up') === rose;
  const tone = favourable ? 'text-emerald-600' : 'text-amber-600';
  // Format the number with its sign; the minus sign is the typographic one.
  const signed = `${rose ? '+' : '−'}${formatKg(Math.abs(change))}${unit}`;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <TrendIcon aria-hidden="true" className={cn('size-3.5', tone)} />
      <span className={cn('font-bold', tone)}>{signed}</span> {sinceText}
    </span>
  );
}

// Row of four body metric tiles: weight, body fat, lean mass and lifetime tonnage.
export default function BiometricMetrics({ scan, changes, totalTonnageKg }) {
  // Read the texts and icons of the tiles.
  const { weight, bodyFat, leanMass, tonnage, latestCaption, emptyValue, emptyCaption } = profileText.metrics;
  // A tile shows a dash when there is no scan or the scan holds no value for it.
  const readValue = (value) => (scan && value > 0 ? formatKg(value) : emptyValue);
  const readUnit = (value, unit) => (scan && value > 0 ? unit : undefined);

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={tr("Body metrics")} className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard
          label={weight.label}
          icon={weight.icon}
          value={readValue(scan?.weightKg)}
          unit={readUnit(scan?.weightKg, weight.unit)}
          caption={scan ? `${weight.scannedPrefix} ${formatDate(scan.date)}` : emptyCaption}
          className="h-full border-l-4 border-gold"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard
          label={bodyFat.label}
          icon={bodyFat.icon}
          value={readValue(scan?.bodyFatPercent)}
          unit={readUnit(scan?.bodyFatPercent, bodyFat.unit)}
          caption={!scan ? emptyCaption : changes ? <ChangeCaption change={changes.bodyFatPercent} unit="%" favourableWhen="down" sinceText={bodyFat.sinceFirstScan} /> : latestCaption}
          tinted
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard
          label={leanMass.label}
          icon={leanMass.icon}
          value={readValue(scan?.leanMassKg)}
          unit={readUnit(scan?.leanMassKg, leanMass.unit)}
          caption={!scan ? emptyCaption : changes ? <ChangeCaption change={changes.leanMassKg} unit=" kg" favourableWhen="up" sinceText={leanMass.sinceFirstScan} /> : latestCaption}
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard label={tonnage.label} icon={tonnage.icon} value={compact(totalTonnageKg)} unit={tonnage.unit} caption={tonnage.caption} tinted className="h-full" />
      </Reveal>
    </section>
  );
}
