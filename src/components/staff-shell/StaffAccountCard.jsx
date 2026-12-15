// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import the session hook.
import { useAuthSession } from '../../hooks/useAuthSession';

// One labelled value of the card.
function Fact({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-[9px] font-bold uppercase tracking-wider text-gold-dark">{label}</dt>
      <dd className="mt-0.5 break-words text-xs font-semibold">{children}</dd>
    </div>
  );
}

// Read-only card with the details of the signed-in staff member; the content given as "children" is shown below the details, as the modules of the front desk are.
// "text" holds the title, the labels, the role name, the empty value and the closing note.
export default function StaffAccountCard({ text, children }) {
  // Read the stored user.
  const session = useAuthSession();
  const user = session?.user ?? {};
  const { title, labels, roleValue, noValue, note } = text;
  // Name of the staff member: the full name, otherwise the first and last name joined.
  const name = (typeof user.full_name === 'string' && user.full_name.trim()) || [user.first_name, user.last_name].filter(Boolean).join(' ').trim();

  // Render the facts, the extra content and the note.
  return (
    <PanelCard className="flex flex-col gap-3">
      <h2 className="text-sm font-extrabold">{title}</h2>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label={labels.name}>{name || noValue}</Fact>
        <Fact label={labels.email}>{user.email || noValue}</Fact>
        <Fact label={labels.phone}>{user.phone || noValue}</Fact>
        <Fact label={labels.role}>{roleValue}</Fact>
      </dl>
      {children}
      <p className="text-[11px] text-muted">{note}</p>
    </PanelCard>
  );
}
