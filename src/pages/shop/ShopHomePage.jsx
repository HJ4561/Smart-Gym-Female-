// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import StaffQuickLinks from '../../components/staff-shell/StaffQuickLinks';
// Import the counters of the home page, the hook and the texts.
import ShopCounters from '../../components/shop-today/ShopCounters';
import { useShopToday } from '../../hooks/useShopToday';
import { shopTodayText } from '../../data/shop/today';
import { t as tr } from '../../i18n/translate';
import ClockCard from '../../components/staff-clock/ClockCard';

// Home page of the shop portal: the figures of the shop and shortcuts to the pages of the portal.
export default function ShopHomePage() {
  // Read the texts of the header and the states.
  const { header, links, loadingLabel, errorMessage } = shopTodayText;
  const { refreshIcon: RefreshIcon } = header;
  // Load the figures of the shop.
  const today = useShopToday();

  // Render the header, the counters and the shortcuts.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Shop")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="shop-home-title">
        <Button type="button" variant="light" size="sm" onClick={today.refresh} icon={<RefreshIcon aria-hidden="true" className="size-4" />}>
          {header.refreshLabel}
        </Button>
      </MemberPageHeader>
      <ClockCard />
      <AsyncState loading={today.loading} error={today.error} onRetry={today.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {today.data && <ShopCounters stats={today.data} />}
      </AsyncState>
      <StaffQuickLinks title={links.title} links={links.items} />
    </div>
  );
}
