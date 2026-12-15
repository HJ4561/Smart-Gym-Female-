// Import React helpers.
import { useCallback, useEffect, useRef, useState } from "react";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import AdminTabs from "../../components/admin-shared/AdminTabs";
import MemberPageHeader from "../../components/member-shared/MemberPageHeader";
// Import the payments sections.
import BillingSummaryTiles from "../../components/member-payments/BillingSummaryTiles";
import CheckoutPanel from "../../components/member-payments/CheckoutPanel";
import PaymentMethodCard from "../../components/member-payments/PaymentMethodCard";
import LockerCreditCard from "../../components/member-payments/LockerCreditCard";
import TransactionLedger from "../../components/member-payments/TransactionLedger";
import InvoiceList from "../../components/member-payments/InvoiceList";
import CompaniesCard from "../../components/member-payments/CompaniesCard";
// Import the membership sections that sit above the payment methods.
import CurrentMembershipCard from "../../components/member-membership/CurrentMembershipCard";
import RenewalCard from "../../components/member-membership/RenewalCard";
import FacilityAddonsCard from "../../components/member-membership/FacilityAddonsCard";
// Import hooks and texts.
import { useBilling } from "../../hooks/useBilling";
import { useCheckout } from "../../hooks/useCheckout";
import { usePayRequest } from "../../hooks/usePayRequest";
import { useCompanies } from "../../hooks/useCompanies";
import { useMembershipPage } from "../../hooks/useMembershipPage";
import { syncMemberProfile } from "../../hooks/useMemberProfileSync";
import { paymentsText } from "../../data/member/payments";
import { membershipText } from "../../data/member/membership";
import { t as tr } from '../../i18n/translate';

// Content of the page once the billing data is loaded: the tiles, the checkout panel while a payment is active and two views behind tabs.
// The billing view holds the payment methods, the locker credit, the transactions, the invoices and the companies; the active companies feed the invoice choice of the checkout panel.
// The membership view holds the current plan, the renewal and the facility add-ons; "membershipPage" holds their data.
function PaymentsContent({
  data,
  checkout,
  companies,
  membershipPage,
  onClose,
}) {
  // Read the numbers of the summary.
  const { summary } = data;
  // The membership is known once its request has finished without an error; null means that the member has no plan.
  const membershipReady = !membershipPage.loading && !membershipPage.error;
  const { membership } = membershipPage;
  // The view that is open and the wrapper of the checkout panel, which is brought into view when a payment starts.
  const [view, setView] = useState(paymentsText.tabs.billing.id);
  const panelRef = useRef(null);
  const checkoutActive = checkout.phase !== "idle";
  const { tabs } = paymentsText;

  // The checkout panel sits above the tabs, so a payment that starts from the membership view scrolls it into view.
  useEffect(() => {
    if (checkoutActive)
      panelRef.current?.scrollIntoView?.({
        behavior: "smooth",
        block: "start",
      });
  }, [checkoutActive]);

  // Render the tiles, the checkout panel, the tabs and the open view.
  return (
    <>
      <BillingSummaryTiles
        summary={summary}
        membership={membershipReady ? membership : undefined}
      />
      {/* The panel is shown between the tiles and the tabs while a checkout is active. */}
      {checkoutActive && (
        <div ref={panelRef} className="scroll-mt-20">
          <CheckoutPanel
            phase={checkout.phase}
            target={checkout.target}
            payable={checkout.payable}
            intent={checkout.intent}
            errorMessage={checkout.errorMessage}
            balance={summary.balance}
            lockerEnabled={summary.lockerEnabled}
            companies={companies.enabled ? companies.activeCompanies : []}
            company={checkout.company}
            onCompanyChange={checkout.setCompany}
            onPayCard={checkout.payByCard}
            onPayLocker={checkout.payByLocker}
            onClose={onClose}
          />
        </div>
      )}
      <AdminTabs
        tabs={[tabs.billing, tabs.membership]}
        active={view}
        onChange={setView}
        label={tabs.label}
      />

      {/* Billing view: the payment methods and the locker credit beside the transactions, the invoices and the companies. */}
      {view === tabs.billing.id && (
        <div
          role="tabpanel"
          id={`${tabs.billing.id}-panel`}
          aria-labelledby={`${tabs.billing.id}-tab`}
          className="grid items-start gap-2.5 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[19rem_minmax(0,1fr)]"
        >
          <div className="flex min-w-0 flex-col gap-2.5">
            <PaymentMethodCard methods={data.methods} />
            <LockerCreditCard
              balance={summary.balance}
              cap={summary.cap}
              percent={summary.percent}
              onStart={checkout.open}
              enabled={summary.lockerEnabled}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-2.5">
            <TransactionLedger transactions={data.transactions} />
            <InvoiceList invoices={data.invoices} />
            <CompaniesCard companies={companies} />
          </div>
        </div>
      )}

      {/* Membership view: the current plan beside the renewal, with the facility add-ons below. */}
      {view === tabs.membership.id && (
        <div
          role="tabpanel"
          id={`${tabs.membership.id}-panel`}
          aria-labelledby={`${tabs.membership.id}-tab`}
          className="flex flex-col gap-2.5"
        >
          <AsyncState
            loading={membershipPage.loading}
            error={membershipPage.error}
            onRetry={membershipPage.retry}
            loadingLabel={membershipText.loadingLabel}
            errorMessage={membershipText.errorMessage}
          >
            <div className="grid items-start gap-2.5 lg:grid-cols-2">
              <CurrentMembershipCard membership={membership} />
              {membership && (
                <RenewalCard
                  plans={membershipPage.plans}
                  currentPlanId={membership.planId}
                  failed={membershipPage.plansFailed}
                  onRetry={membershipPage.retryPlans}
                />
              )}
            </div>
            {membership && (
              <FacilityAddonsCard
                items={membershipPage.facilities}
                failed={membershipPage.facilitiesFailed}
                onRetry={membershipPage.retryFacilities}
              />
            )}
          </AsyncState>
        </div>
      )}
    </>
  );
}

// Payments page: loads the billing data, opens the checkout for a pay link and assembles the sections only.
export default function MemberPaymentsPage() {
  // Load the billing data; refresh() reloads it quietly after a payment.
  const { data, loading, error, reload, refresh } = useBilling();
  // Read the pay link of the address.
  const { request, clear } = usePayRequest();
  // Load the membership, the plans and the facilities of the membership cards.
  const membershipPage = useMembershipPage();
  const { retry: reloadMembership } = membershipPage;
  // After a payment that finished at once, refresh the billing data and the membership of the member, which a renewal or an add-on changes.
  const handlePaid = useCallback(() => {
    refresh();
    reloadMembership();
    syncMemberProfile();
  }, [refresh, reloadMembership]);
  // Own the checkout panel.
  const checkout = useCheckout({
    onPaid: handlePaid,
    lockerEnabled: data?.summary.lockerEnabled === true,
  });
  // Load the companies for tax invoices; they stay hidden when company invoices are not available.
  const companies = useCompanies();
  const { open, close } = checkout;
  const { header } = paymentsText;

  // Open the checkout once for a valid pay link; no request is sent until the member presses a pay button.
  useEffect(() => {
    if (request) open(request);
  }, [request, open]);

  // Close the panel and remove the pay link from the address.
  const handleClose = () => {
    close();
    clear();
  };

  // Render the header with the counts of the summary, then the content.
  return (
    <>
      <Seo title={tr("Payments")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <MemberPageHeader
          title={header.title}
          highlight={header.highlight}
          description={header.description}
        >
          {data && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-card">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-gold"
                />
                {data.summary.transactions} {header.transactionsSuffix}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-card">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-emerald-500"
                />
                {header.pendingInvoicesPrefix} {data.summary.pendingInvoices}
              </span>
            </div>
          )}
        </MemberPageHeader>
        <AsyncState
          loading={loading}
          error={error}
          onRetry={reload}
          loadingLabel={paymentsText.loadingLabel}
          errorMessage={paymentsText.errorMessage}
        >
          {data && (
            <PaymentsContent
              data={data}
              checkout={checkout}
              companies={companies}
              membershipPage={membershipPage}
              onClose={handleClose}
            />
          )}
        </AsyncState>
      </div>
    </>
  );
}
