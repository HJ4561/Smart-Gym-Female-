// Import the router helper that keeps the tab in the address.
import { useSearchParams } from 'react-router-dom';
// Import shared pieces.
import Seo from '../../components/layout/Seo';
import FilterToolbar from '../../components/ui/FilterToolbar';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the table, the hook and the texts.
import ClientsTable from '../../components/nutrition-portal/ClientsTable';
import { useNutritionClients } from '../../hooks/useNutritionClients';
import { nutritionClientsText } from '../../data/nutritionPortal/clients';
import { t as tr } from '../../i18n/translate';

// List of the clients of the nutritionist with the status tabs and the search; the chosen tab lives in the address so the counters of the home page can link to it.
export default function NutritionClientsPage() {
  // Read the texts of the page and the chosen tab; an unknown tab falls back to all clients.
  const { header, tabs, search } = nutritionClientsText;
  const [params, setParams] = useSearchParams();
  const requested = params.get('status');
  const tabId = tabs.items.some((tab) => tab.id === requested) ? requested : 'all';
  // Load the clients of the tab.
  const list = useNutritionClients(tabId);
  // Change the tab; the first tab leaves the address clean.
  const changeTab = (id) => setParams(id === 'all' ? {} : { status: id }, { replace: true });

  // Render the header, the tabs with the search and the table.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Clients")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="nutrition-clients-title" />
      <FilterToolbar
        leading={<AdminTabs tabs={tabs.items} active={tabId} onChange={changeTab} label={tabs.label} />}
        search={{ value: list.query, onChange: list.setQuery, placeholder: search.placeholder, label: search.label }}
      />
      <div id={`${tabId}-panel`} role="tabpanel" aria-labelledby={`${tabId}-tab`}>
        <ClientsTable list={list} />
      </div>
    </div>
  );
}
