// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the finance sections.
import RangeTabs from '../../components/admin-finance/RangeTabs';
import FinanceStats from '../../components/admin-finance/FinanceStats';
import RevenueChart from '../../components/admin-finance/RevenueChart';
import RevenueSources from '../../components/admin-finance/RevenueSources';
import TopMembers from '../../components/admin-finance/TopMembers';
import TransactionsTable from '../../components/admin-finance/TransactionsTable';
// Import hooks and texts.
import { useFinanceReport } from '../../hooks/useFinanceReport';
import { useFinanceTransactions } from '../../hooks/useFinanceTransactions';
import { useFinanceTransactionDetail } from '../../hooks/useFinanceTransactionDetail';
import { useFinanceStatement } from '../../hooks/useFinanceStatement';
import { adminFinanceText } from '../../data/admin/finance';
import { t as tr } from '../../i18n/translate';

// Currency of every amount; the backend sends plain numbers.
const CURRENCY = 'SAR';

// Revenue and payments: the money received in a chosen period, where it comes from, who paid the most and every transaction.
export default function AdminFinancePage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage } = adminFinanceText;
  const { statementIcon: StatementIcon } = header;
  // Report period that is shown; the report cards and the statement follow it, while the ledger has its own filters.
  const [range, setRange] = useState('30d');
  // Load the report, the server paged ledger, the detail drawer and the statement download.
  const { data, loading, error, reload } = useFinanceReport(range);
  const ledger = useFinanceTransactions();
  const detail = useFinanceTransactionDetail();
  const statement = useFinanceStatement(range);

  // Render the header and the period control at once, then the sections.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Finance")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-finance-title" className="print:hidden">
        <Button type="button" variant="light" size="sm" disabled={statement.busy} onClick={statement.download} icon={<StatementIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {statement.busy ? header.statementBusyLabel : header.statementLabel}
        </Button>
      </MemberPageHeader>
      {/* The period control stays on screen while the report loads. */}
      <RangeTabs range={range} onChange={setRange} rangeLabel={data?.summary.rangeLabel} />
      <FormAlert status={statement.notice.status} message={statement.notice.message} />
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && (
          <>
            <FinanceStats summary={data.summary} currency={CURRENCY} />
            <RevenueChart months={data.months} currency={CURRENCY} />
            <div className="grid gap-2.5 sm:gap-3 lg:grid-cols-[3fr_2fr]">
              <RevenueSources data={data.streams} currency={CURRENCY} periodLabel={data.summary.rangeLabel} />
              <TopMembers data={data.topMembers} currency={CURRENCY} />
            </div>
          </>
        )}
      </AsyncState>
      <TransactionsTable ledger={ledger} detail={detail} currency={CURRENCY} />
    </div>
  );
}
