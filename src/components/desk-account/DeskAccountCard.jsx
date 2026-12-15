// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import StaffAccountCard from '../staff-shell/StaffAccountCard';
// Import hooks and texts.
import { useDeskAccess } from '../../hooks/useDeskAccess';
import { deskAccountText } from '../../data/desk/pages';

// Read-only card with the details of the signed-in receptionist and the front-desk modules the admin ticked for them.
export default function DeskAccountCard() {
  // Read the modules and the texts of the card.
  const { modules } = useDeskAccess();
  const { labels, noModules, moduleLabels } = deskAccountText;

  // Render the shared card with the module chips below the details.
  return (
    <StaffAccountCard text={deskAccountText}>
      <div className="flex flex-col gap-1.5">
        <p className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{labels.modules}</p>
        {modules.length === 0 ? (
          <p className="text-[11px] text-muted">{noModules}</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {modules.map((key) => (
              <li key={key}>
                <StatusPill tone="success" className="normal-case tracking-normal">
                  {moduleLabels[key] ?? key}
                </StatusPill>
              </li>
            ))}
          </ul>
        )}
      </div>
    </StaffAccountCard>
  );
}
