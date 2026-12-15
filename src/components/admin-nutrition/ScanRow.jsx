// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { formatScanDate } from '../../utils/buildScanModel';
// Import the shared table styles.
import { tableRowTopClass } from '../../constants/tableStyles';

// Show a measurement, or a dash when it is missing.
const show = (value, dash) => (value === null ? dash : String(value));

// One body scan, rendered as a table row on tablets and desktops and as a card on phones.
export default function ScanRow({ scan, variant }) {
  // Read the texts of the row.
  const { emptyValue, labels } = adminNutritionText.inbody.scans;
  // The date is written from its calendar parts, so no time zone can shift it.
  const date = formatScanDate(scan.date) || emptyValue;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-1.5 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <p className="text-[10.5px] font-bold">{date}</p>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1">
          <div>
            <dt className="text-[10px] text-muted">{labels.weight}</dt>
            <dd className="font-semibold">{show(scan.weightKg, emptyValue)}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-muted">{labels.bodyFat}</dt>
            <dd className="font-semibold">{show(scan.bodyFatPercent, emptyValue)}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-muted">{labels.leanMass}</dt>
            <dd className="font-semibold">{show(scan.leanMassKg, emptyValue)}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-muted">{labels.fatMass}</dt>
            <dd className="font-semibold">{show(scan.fatMassKg, emptyValue)}</dd>
          </div>
          <div>
            <dt className="text-[10px] text-muted">{labels.visceralFat}</dt>
            <dd className="font-semibold">{show(scan.visceralFatKg, emptyValue)}</dd>
          </div>
        </dl>
        {scan.notes && <p className="text-muted">{scan.notes}</p>}
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowTopClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 font-bold">{date}</td>
      <td className="px-2 py-1.5">{show(scan.weightKg, emptyValue)}</td>
      <td className="px-2 py-1.5">{show(scan.bodyFatPercent, emptyValue)}</td>
      <td className="px-2 py-1.5">{show(scan.leanMassKg, emptyValue)}</td>
      <td className="px-2 py-1.5">{show(scan.fatMassKg, emptyValue)}</td>
      <td className="px-2 py-1.5">{show(scan.visceralFatKg, emptyValue)}</td>
      <td className="py-1.5 pl-2 pr-3 text-muted">{scan.notes}</td>
    </tr>
  );
}
