// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the sections of the home page.
import DeskCounters from '../../components/desk-today/DeskCounters';
import DeskLookupBar from '../../components/desk-today/DeskLookupBar';
import DeskQuickLinks from '../../components/desk-today/DeskQuickLinks';
// Import hooks, texts and module keys.
import { useDeskToday } from '../../hooks/useDeskToday';
import { useDeskAccess } from '../../hooks/useDeskAccess';
import { deskTodayText } from '../../data/desk/today';
import { DESK_MODULES } from '../../constants/deskModules';
import { t as tr } from '../../i18n/translate';
import ClockCard from '../../components/staff-clock/ClockCard';

// Home page of the front desk: the counters of the day for the ticked modules, a quick member search and shortcuts to the pages of the desk.
export default function DeskHomePage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage } = deskTodayText;
  const { refreshIcon: RefreshIcon } = header;
  // Load the counters and read the modules of the receptionist.
  const today = useDeskToday();
  const { has, modules } = useDeskAccess();

  // Render the header, the counters, the member search and the shortcuts.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Front desk")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="desk-home-title">
        <Button type="button" variant="light" size="sm" onClick={today.refresh} icon={<RefreshIcon aria-hidden="true" className="size-4" />}>
          {header.refreshLabel}
        </Button>
      </MemberPageHeader>
      <ClockCard />
      {modules.length > 0 && (
      <AsyncState loading={today.loading} error={today.error} onRetry={today.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {today.data && <DeskCounters model={today.data} />}
      </AsyncState>
      )}
      {has(DESK_MODULES.GATE) && <DeskLookupBar />}
      <DeskQuickLinks />
    </div>
  );
}
