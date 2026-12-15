// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import AdminTableHead from '../admin-shared/AdminTableHead';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminReportsText } from '../../data/admin/reports';
import { formatSessionMoment } from '../../utils/formatSessionTime';
// Import the shared table styles.
import { tableHeadRowClass, tableRowClass } from '../../constants/tableStyles';

// Shared look of the small action buttons of a row.
const actionClass = 'inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-bold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// Actions of one archive row: a three-dot menu with download and delete; a delete that needs a second press shows its question in place of the menu.
function RowActions({ record, center }) {
  const { downloadLabel, downloadIcon, deleteLabel, deleteIcon, confirmDeleteLabel, keepLabel } = adminReportsText.history;
  // Every action is blocked while any action runs.
  const busy = Boolean(center.preparing);
  const confirming = center.confirmDeleteId === record.id;
  if (confirming) {
    return (
      <span className="inline-flex flex-wrap items-center justify-end gap-1">
        <button type="button" disabled={busy} onClick={() => center.confirmDelete(record)} className={`${actionClass} bg-red-50 text-red-700`}>
          {confirmDeleteLabel}
        </button>
        <button type="button" disabled={busy} onClick={center.keepReport} className={`${actionClass} text-muted`}>
          {keepLabel}
        </button>
      </span>
    );
  }
  const items = [
    { key: 'download', ariaLabel: `${downloadLabel} ${record.name}`, label: downloadLabel, icon: downloadIcon, onSelect: () => center.redownload(record) },
    { key: 'delete', ariaLabel: `${deleteLabel} ${record.name}`, label: deleteLabel, icon: deleteIcon, danger: true, onSelect: () => center.askDelete(record) },
  ];
  return (
    <span className="inline-flex justify-end">
      <RowActionsMenu name={record.name} items={items} busy={busy} />
    </span>
  );
}

// Archive of generated reports as a table on tablets and desktops and as cards on phones.
export default function ExportHistory({ center }) {
  // Read the texts and icons of the archive.
  const { eyebrow, title, fileIcon: FileIcon, columns, rowsSuffix, sizeSuffix, readyLabel, emptyMessage } = adminReportsText.history;
  const entries = center.history;

  // Render the heading and the list.
  return (
    <section aria-labelledby="export-history-title" className="flex flex-col gap-2">
      <div>
        <p className={tableHeadRowClass}>{eyebrow}</p>
        <h2 id="export-history-title" className="text-base font-bold leading-tight sm:text-lg">
          {title}
        </h2>
      </div>
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard>
          {entries.length === 0 ? (
            <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{emptyMessage}</p>
          ) : (
            <>
              {/* Table layout for tablets and desktops. */}
              <div className="hidden md:block">
                <table className="w-full text-left">
                  <caption className="sr-only">{title}</caption>
                  <AdminTableHead columns={columns} />
                  <tbody>
                    {entries.map((record) => (
                      <tr key={record.id} className={tableRowClass}>
                        <td className="py-1.5 pl-3 pr-2">
                          <div className="flex items-center gap-2.5">
                            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-soft/70 text-sm text-gold-dark">
                              <FileIcon />
                            </span>
                            <span className="break-all font-bold">{record.name}</span>
                          </div>
                        </td>
                        <td className="px-2 py-1.5">{record.period}</td>
                        <td className="px-2 py-1.5">
                          {formatSessionMoment(record.generatedAt)} · {record.by}
                        </td>
                        <td className="px-2 py-1.5">
                          <span className="font-bold">
                            {record.sizeKb} {sizeSuffix}
                          </span>{' '}
                          <span className="text-muted">
                            ({record.rowCount.toLocaleString('en-US')} {rowsSuffix})
                          </span>
                        </td>
                        <td className="px-2 py-1.5">
                          <StatusPill tone="success">{readyLabel}</StatusPill>
                        </td>
                        <td className="py-1.5 pl-2 pr-3 text-right">
                          <RowActions record={record} center={center} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Card layout for phones. */}
              <ul className="flex flex-col gap-1.5 md:hidden">
                {entries.map((record) => (
                  <li key={record.id} className="flex flex-col gap-1 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
                    <div className="flex items-start justify-between gap-2">
                      <p className="break-all font-bold">{record.name}</p>
                      <StatusPill tone="success">{readyLabel}</StatusPill>
                    </div>
                    <p className="text-muted">{record.period}</p>
                    <p className="text-muted">
                      {formatSessionMoment(record.generatedAt)} · {record.by}
                    </p>
                    <p>
                      <span className="font-bold">
                        {record.sizeKb} {sizeSuffix}
                      </span>{' '}
                      <span className="text-muted">
                        ({record.rowCount.toLocaleString('en-US')} {rowsSuffix})
                      </span>
                    </p>
                    <RowActions record={record} center={center} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </PanelCard>
      </Reveal>
    </section>
  );
}
