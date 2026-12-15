// Import the shared pieces.
import PanelCard from '../member-shared/PanelCard';
import StaffQuickLinks from '../staff-shell/StaffQuickLinks';
// Import texts and the hook.
import { deskTodayText } from '../../data/desk/today';
import { useDeskAccess } from '../../hooks/useDeskAccess';

// Shortcut cards to the pages of the ticked modules; when no module is ticked a calm message explains what to do.
export default function DeskQuickLinks() {
  // Read the texts and the modules of the receptionist.
  const { title, items } = deskTodayText.links;
  const { icon: EmptyIcon, title: emptyTitle, text: emptyText } = deskTodayText.noModules;
  const { has } = useDeskAccess();
  const links = items.filter((item) => has(item.module));

  // Explain the empty state.
  if (links.length === 0) {
    return (
      <PanelCard className="flex flex-col items-center gap-2 py-8 text-center">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark">
          <EmptyIcon />
        </span>
        <h2 className="text-sm font-extrabold">{emptyTitle}</h2>
        <p className="max-w-sm text-[11px] text-muted sm:text-xs">{emptyText}</p>
      </PanelCard>
    );
  }

  // Render the shortcut cards.
  return <StaffQuickLinks title={title} links={links} />;
}
