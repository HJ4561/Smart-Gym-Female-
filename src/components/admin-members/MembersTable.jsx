// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import MemberRow from './MemberRow';
import ListPagination from '../admin-shared/ListPagination';
// Import texts and helpers.
import { adminMembersText } from '../../data/admin/members';
import { cn } from '../../utils/cn';
// Import the shared table styles.
import { tableHeadRowClass } from '../../constants/tableStyles';

// Checkbox with the shared look.
const checkboxClass = 'size-4 cursor-pointer rounded border-charcoal/30 accent-gold';

// Table of members on tablets and desktops, cards on phones, with the pagination below.
export default function MembersTable({ directory }) {
  // Read the texts of the table.
  const { columns, selectAllLabel, emptyMessage, caption } = adminMembersText.table;
  const { pagination } = adminMembersText;
  const { readOnly, rows, count, firstIndex, page, pageCount, changePage, selectedIds, allVisibleSelected, toggleAllVisible } = directory;

  // Render the list and the pagination.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div aria-live="polite">
          {rows.length === 0 ? (
            <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{emptyMessage}</p>
          ) : (
            <>
              {/* Table layout for tablets and desktops. */}
              <div className="hidden md:block">
                <table className="w-full text-left">
                  <caption className="sr-only">{caption}</caption>
                  <thead>
                    <tr className={tableHeadRowClass}>
                      {!readOnly && (
                        <th scope="col" className="rounded-l-md py-1.5 pl-3 pr-1">
                          <input type="checkbox" checked={allVisibleSelected} onChange={toggleAllVisible} aria-label={selectAllLabel} className={checkboxClass} />
                        </th>
                      )}
                      {columns.map((column, index) => (
                        <th key={column} scope="col" className={cn('px-2 py-1.5', index === 0 && readOnly && 'rounded-l-md pl-3', index === columns.length - 1 && 'rounded-r-md pr-3 text-right')}>
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((member) => (
                      <MemberRow key={member.id} member={member} variant="row" selected={selectedIds.has(member.id)} directory={directory} />
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Card layout for phones. */}
              <ul className="flex flex-col gap-1.5 md:hidden">
                {rows.map((member) => (
                  <MemberRow key={member.id} member={member} variant="card" selected={selectedIds.has(member.id)} directory={directory} />
                ))}
              </ul>
            </>
          )}
        </div>
        <ListPagination
          variant="compact"
          label={pagination.label}
          page={page}
          pageCount={pageCount}
          onPageChange={changePage}
          summary={
            <>
              {pagination.showing} <span className="font-bold text-charcoal">{count === 0 ? 0 : firstIndex + 1}</span>-<span className="font-bold text-charcoal">{firstIndex + rows.length}</span> {pagination.of}{' '}
              <span className="font-bold text-charcoal">{count}</span> {pagination.members}
            </>
          }
        />
      </PanelCard>
    </Reveal>
  );
}
