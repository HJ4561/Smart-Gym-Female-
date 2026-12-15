// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import ListPagination from '../admin-shared/ListPagination';
// Import the sections of the tab.
import ZatcaInvoiceFilters from './ZatcaInvoiceFilters';
import ZatcaInvoiceRow from './ZatcaInvoiceRow';
import ZatcaInvoiceDetail from './ZatcaInvoiceDetail';
import ZatcaDebitNoteForm from './ZatcaDebitNoteForm';
// Import the hooks, the texts and the shared table classes.
import { useZatcaInvoices } from '../../hooks/useZatcaInvoices';
import { useZatcaDocumentActions } from '../../hooks/useZatcaDocumentActions';
import { adminZatcaText } from '../../data/admin/zatca';
import { tableHeadRowClass } from '../../constants/tableStyles';
import { cn } from '../../utils/cn';

// Invoices tab: the filters, the server paged log of every tax invoice, credit note and debit note, the open detail and the two admin actions.
// "zatca" is the result of useZatcaStatus; "initialStatus" is the status filter the tab opens with.
export default function ZatcaInvoicesTab({ zatca, canEdit, initialStatus = '' }) {
  // Read the texts of the tab.
  const { listLabel, columns, countSuffix, emptyMessage, errorMessage, loadingLabel, paginationLabel, gridClass } = adminZatcaText.invoices;
  // Own the log and the actions; after an action the list, the open detail and the counters are loaded again.
  const invoices = useZatcaInvoices({ initialStatus });
  const actions = useZatcaDocumentActions({
    showNotice: invoices.showNotice,
    onChanged: () => {
      invoices.refreshAll();
      zatca.refresh();
    },
  });
  const { list } = invoices;
  const items = list.data?.items ?? [];
  const count = list.data?.count ?? 0;
  // The size of a page is not known, so the next button follows the "next" address of the answer.
  const pageCount = list.data?.hasNext ? invoices.page + 1 : invoices.page;

  // Render the filters, the list and the pagination.
  return (
    <PanelCard className="flex flex-col gap-3">
      <ZatcaInvoiceFilters invoices={invoices} />
      <FormAlert status={invoices.notice.status} message={invoices.notice.message} />
      <AsyncState loading={list.loading} error={list.error} empty={!list.loading && !list.error && items.length === 0} onRetry={list.reload} loadingLabel={loadingLabel} errorMessage={errorMessage} emptyMessage={emptyMessage}>
        <div className="flex flex-col gap-1.5">
          {/* Header strip of the columns, shown from tablets upward. */}
          <div aria-hidden="true" className={cn('hidden rounded-md px-3 py-1.5 md:grid md:gap-2', tableHeadRowClass, gridClass)}>
            {columns.map((label) => (
              <span key={label}>{label}</span>
            ))}
            <span />
          </div>
          <ul aria-label={listLabel} className="flex flex-col gap-1.5 md:gap-0">
            {items.map((document) => (
              <ZatcaInvoiceRow key={document.id} document={document} open={invoices.openId === document.id} onToggle={() => invoices.toggle(document.id)}>
                <ZatcaInvoiceDetail document={document} state={invoices.detail} canEdit={canEdit} actions={actions} onRetry={invoices.detail.reload} onDownload={invoices.download} />
              </ZatcaInvoiceRow>
            ))}
          </ul>
          <ListPagination summary={`${count} ${countSuffix}`} page={invoices.page} pageCount={pageCount} onPageChange={invoices.setPage} label={paginationLabel} variant="compact" />
        </div>
      </AsyncState>
      {actions.debitFor && <ZatcaDebitNoteForm document={actions.debitFor} busy={actions.debitBusy} error={actions.debitError} fieldErrors={actions.debitFieldErrors} onSubmit={actions.createDebit} onClose={actions.closeDebit} />}
    </PanelCard>
  );
}
