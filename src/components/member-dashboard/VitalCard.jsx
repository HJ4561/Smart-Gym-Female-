// Import the shared surface.
import PanelCard from '../member-shared/PanelCard';

// Frame of one vitals tile: label with an icon at the top and the content below.
export default function VitalCard({ label, icon: Icon, children }) {
  // Render the label row and the content slot.
  return (
    <PanelCard as="article" className="flex h-full flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold text-muted">{label}</h3>
        <Icon aria-hidden="true" className="size-4 text-gold-dark" />
      </div>
      {children}
    </PanelCard>
  );
}
