// Import React helpers and the router hook for the query string.
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import StatusPill from '../../components/member-shared/StatusPill';
import AdminTabs from '../../components/admin-shared/AdminTabs';
// Import the tabs.
import ZatcaOverviewTab from '../../components/admin-zatca/ZatcaOverviewTab';
import ZatcaInvoicesTab from '../../components/admin-zatca/ZatcaInvoicesTab';
import ZatcaCompaniesTab from '../../components/admin-zatca/ZatcaCompaniesTab';
import ZatcaDetailsTab from '../../components/admin-zatca/ZatcaDetailsTab';
import ZatcaGoLiveTab from '../../components/admin-zatca/ZatcaGoLiveTab';
import ZatcaTestBanner from '../../components/admin-zatca/ZatcaTestBanner';
import ZatcaActivityTab from '../../components/admin-zatca/ZatcaActivityTab';
// Import hooks and texts.
import { useZatcaAccess } from '../../hooks/useZatcaAccess';
import { useZatcaStatus } from '../../hooks/useZatcaStatus';
import { adminZatcaText } from '../../data/admin/zatca';
import { t as tr } from '../../i18n/translate';

// Ids of the tabs; the first one is the default.
const TAB_IDS = adminZatcaText.tabs.map((tab) => tab.id);

// Header of the page; the environment and the switch are only shown once the status is loaded.
function ZatcaHeader({ status, onRefresh }) {
  // Read the texts and the icon of the header.
  const { header } = adminZatcaText;
  const { refreshIcon: RefreshIcon } = header;

  // Render the header.
  return (
    <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-zatca-title">
      {status && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold shadow-card">
            {status.environmentLabel}
            {status.testMode && <StatusPill tone="warning">{header.testLabel}</StatusPill>}
          </p>
          <StatusPill tone={status.enabled ? 'success' : 'muted'} className="px-2.5 py-1">
            {status.enabled ? header.onLabel : header.offLabel}
          </StatusPill>
          <Button type="button" variant="light" size="sm" onClick={onRefresh} icon={<RefreshIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {header.refreshLabel}
          </Button>
        </div>
      )}
    </MemberPageHeader>
  );
}

// E-invoicing page: the overview with the switch, the business details, the go-live steps, the invoice log, the companies and the activity of the ZATCA connection.
// The active tab is kept in the "tab" query parameter. A manager can read everything and change nothing.
export default function AdminZatcaPage() {
  // Read the texts of the page.
  const { readOnlyNote, loadingLabel, errorMessage, tabsLabel, tabs } = adminZatcaText;
  const { canEdit } = useZatcaAccess();
  const zatca = useZatcaStatus();
  const [params, setParams] = useSearchParams();
  // The status filter the invoice log opens with, set by a counter tile of the overview.
  const [invoiceStatus, setInvoiceStatus] = useState('');
  // An unknown value of the query falls back to the overview.
  // The former "setup" tab is now the business details tab, so an old link still opens the right place.
  const rawTab = params.get('tab');
  const requested = rawTab === 'setup' ? 'details' : rawTab;
  const tab = TAB_IDS.includes(requested) ? requested : TAB_IDS[0];

  // Open a tab.
  const openTab = (id) => setParams({ tab: id });
  // Open the invoice log with one status filter.
  const openInvoices = (statusFilter) => {
    setInvoiceStatus(statusFilter);
    openTab('invoices');
  };
  // Open the invoice log without a filter, which is what the tab bar does.
  const changeTab = (id) => {
    if (id === 'invoices') setInvoiceStatus('');
    openTab(id);
  };

  // Render the header and, once the status is loaded, the note, the tabs and the active tab.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("E-invoicing")} noindex />
      <ZatcaHeader status={zatca.status} onRefresh={zatca.refresh} />
      <AsyncState loading={zatca.loading} error={zatca.error} onRetry={zatca.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {zatca.status && (
          <>
            <ZatcaTestBanner status={zatca.status} />
            {!canEdit && <FormAlert status="info" message={readOnlyNote} />}
            <AdminTabs tabs={tabs} active={tab} onChange={changeTab} label={tabsLabel} />
            <div role="tabpanel" id={`${tab}-panel`} aria-labelledby={`${tab}-tab`}>
              {tab === 'overview' && <ZatcaOverviewTab zatca={zatca} canEdit={canEdit} onOpenInvoices={openInvoices} onOpenGoLive={() => openTab('golive')} />}
              {tab === 'invoices' && <ZatcaInvoicesTab zatca={zatca} canEdit={canEdit} initialStatus={invoiceStatus} />}
              {tab === 'companies' && <ZatcaCompaniesTab canEdit={canEdit} />}
              {tab === 'details' && <ZatcaDetailsTab zatca={zatca} canEdit={canEdit} />}
              {tab === 'golive' && <ZatcaGoLiveTab zatca={zatca} canEdit={canEdit} onOpenDetails={() => openTab('details')} onOpenInvoices={() => changeTab('invoices')} />}
              {tab === 'activity' && <ZatcaActivityTab />}
            </div>
          </>
        )}
      </AsyncState>
    </div>
  );
}
