// Import the shared card and the texts.
import PanelCard from '../member-shared/PanelCard';
import { adminDashboardText } from '../../data/admin/dashboard';

// Small card that replaces a dashboard section whose data could not be loaded; the rest of the page keeps working.
export default function SectionUnavailable({ title }) {
  // Render the optional section title and the message.
  return (
    <PanelCard className="flex h-full flex-col gap-1.5">
      {title && <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>}
      <p role="status" className="text-[11px] text-muted sm:text-xs">
        {adminDashboardText.unavailableMessage}
      </p>
    </PanelCard>
  );
}
