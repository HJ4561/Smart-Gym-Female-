// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import ListPagination from '../admin-shared/ListPagination';
import RegistrationRow from './RegistrationRow';
// Import texts.
import { adminRegistrationsText } from '../../data/admin/registrations';

// Table of signups on tablets and desktops, cards on phones, with the pagination below.
export default function RegistrationsTable({ queue }) {
  // Read the texts of the table.
  const { columns, emptyMessage, paginationLabel, caption, summary } = adminRegistrationsText.table;
  const { visible, total, firstIndex, page, pageCount, setPage } = queue;

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div aria-live="polite">
          {total === 0 ? (
            <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{emptyMessage}</p>
          ) : (
            <>
              {/* Table layout for tablets and desktops. */}
              <div className="hidden md:block">
                <table className="w-full text-left">
                  <caption className="sr-only">{caption}</caption>
                  <AdminTableHead columns={columns} />
                  <tbody>
                    {visible.map((registration) => (
                      <RegistrationRow key={registration.id} registration={registration} variant="row" queue={queue} />
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Card layout for phones. */}
              <ul className="flex flex-col gap-1.5 md:hidden">
                {visible.map((registration) => (
                  <RegistrationRow key={registration.id} registration={registration} variant="card" queue={queue} />
                ))}
              </ul>
            </>
          )}
        </div>
        <ListPagination
          label={paginationLabel}
          page={page}
          pageCount={pageCount}
          onPageChange={setPage}
          summary={
            <>
              {summary.showing} <span className="font-bold text-charcoal">{total === 0 ? 0 : firstIndex + 1}</span> {summary.to} <span className="font-bold text-charcoal">{firstIndex + visible.length}</span> {summary.of} <span className="font-bold text-charcoal">{total}</span> {summary.suffix}
            </>
          }
        />
      </PanelCard>
    </Reveal>
  );
}
