// Import shared pieces.
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ScanRow from '../admin-nutrition/ScanRow';
// Import the texts.
import { nutritionClientsText } from '../../data/nutritionPortal/clients';
import { adminNutritionText } from '../../data/admin/nutrition';

// Panel with the body scans of a client and the button that opens the form of a new scan; the rows are the ones of the admin scan log.
export default function ClientScansPanel({ scans, onAdd }) {
  // Read the texts of the panel and of the scan table.
  const { title, addLabel, addIcon: AddIcon } = nutritionClientsText.detail.scans;
  const { empty, caption, columns } = adminNutritionText.inbody.scans;

  // Render the heading with its button and the list or the empty message.
  return (
    <PanelCard className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold">{title}</h2>
        <Button type="button" variant="light" size="sm" onClick={onAdd} icon={<AddIcon aria-hidden="true" className="size-4" />}>
          {addLabel}
        </Button>
      </div>
      {scans.length === 0 ? (
        <p className="rounded-xl bg-alabaster/70 p-3 text-center text-[10.5px] text-muted">{empty}</p>
      ) : (
        <>
          {/* Table layout for tablets and desktops. */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <caption className="sr-only">{caption}</caption>
              <AdminTableHead columns={columns} />
              <tbody>
                {scans.map((scan) => (
                  <ScanRow key={scan.id ?? scan.date} scan={scan} variant="row" />
                ))}
              </tbody>
            </table>
          </div>
          {/* Card layout for phones. */}
          <ul className="flex flex-col gap-1.5 md:hidden">
            {scans.map((scan) => (
              <ScanRow key={scan.id ?? scan.date} scan={scan} variant="card" />
            ))}
          </ul>
        </>
      )}
    </PanelCard>
  );
}
