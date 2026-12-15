// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import InitialsBadge from '../admin-shared/InitialsBadge';
import MemberActionsMenu from './MemberActionsMenu';
import MemberActionPanel from './MemberActionPanel';
import MemberFile from './MemberFile';
// Import texts and helpers.
import { adminMembersText } from '../../data/admin/members';
import { humanizeStatus } from '../../utils/buildMemberModel';
import { formatCalendarDate, formatTimeRemaining } from '../../utils/formatTimeRemaining';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';

// Checkbox with the shared look.
const checkboxClass = 'size-4 cursor-pointer rounded border-charcoal/30 accent-gold';

// Pill with the plan of the member; members without a plan see a quiet text.
function PlanBadge({ plan }) {
  if (!plan) return <span className="text-[10.5px] italic text-muted">{adminMembersText.table.noPlanLabel}</span>;
  return (
    <StatusPill tone="neutral" className="normal-case tracking-normal">
      {plan}
    </StatusPill>
  );
}

// Open dialog of a row: the member file or the form of an action.
function RowPanel({ member, directory }) {
  const { panel, actions, closePanel } = directory;
  if (panel.kind === 'file') return <MemberFile member={member} onClose={closePanel} buildLookupPath={directory.lookupPathBuilder} />;
  return <MemberActionPanel member={member} kind={panel.kind} busyKind={actions.busyKind} error={actions.error} fieldErrors={actions.fieldErrors} onRun={actions.run} onCancel={closePanel} />;
}

// Buttons of a row: the member file and the action menu.
function RowActions({ member, directory }) {
  const { table } = adminMembersText;
  const { fileIcon: FileIcon, fileLabel } = table;
  const busy = directory.actions.busyKind !== '';
  return (
    <div className="inline-flex items-center gap-1">
      <button type="button" aria-label={`${fileLabel} ${member.fullName}`} aria-haspopup="dialog" onClick={() => directory.togglePanel(member.id, 'file')} className="inline-flex h-6 items-center gap-1 rounded-full bg-alabaster px-2.5 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft">
        <FileIcon aria-hidden="true" className="size-3.5 text-gold-dark" />
        {fileLabel}
      </button>
      {!directory.readOnly && <MemberActionsMenu member={member} busy={busy} onSelect={(kind) => directory.togglePanel(member.id, kind)} />}
    </div>
  );
}

// One member, rendered as a table row on tablets and desktops and as a card on phones; the open dialog of the row is rendered from the table row.
export default function MemberRow({ member, variant, selected, directory }) {
  // Read the texts of the row.
  const { statuses, table } = adminMembersText;
  const status = statuses[member.status] ?? { label: humanizeStatus(member.status), tone: 'neutral' };
  const expiry = member.expiryDate ? formatCalendarDate(member.expiryDate) : table.missing;
  const timeLeft = formatTimeRemaining(member.timeRemaining, member.status);
  const open = directory.panel?.id === member.id;
  // The member file and every action open in a dialog, which is rendered once, from the table row, so that the two layouts never open it twice.
  const phone = member.phone || table.missing;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          {!directory.readOnly && <input type="checkbox" checked={selected} onChange={() => directory.toggleSelected(member.id)} aria-label={`${table.selectRowLabel} ${member.fullName}`} className={`${checkboxClass} mt-2.5`} />}
          <InitialsBadge name={member.fullName} />
          <div className="min-w-0 flex-1">
            <p className="break-words text-[10.5px] font-bold">{member.fullName}</p>
            <p className="break-all text-muted">{member.email}</p>
            <p className="text-muted">{phone}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PlanBadge plan={member.plan} />
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
          </div>
          <p className="font-mono text-[10px] text-muted">{member.iqama || table.missing}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted">
            {expiry} · {timeLeft}
          </p>
          <RowActions member={member} directory={directory} />
        </div>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <>
      <tr className={tableRowClass}>
        {!directory.readOnly && (
          <td className="py-1.5 pl-3 pr-1">
            <input type="checkbox" checked={selected} onChange={() => directory.toggleSelected(member.id)} aria-label={`${table.selectRowLabel} ${member.fullName}`} className={checkboxClass} />
          </td>
        )}
        <td className={directory.readOnly ? 'py-1.5 pl-3 pr-2' : 'px-2 py-1.5'}>
          <div className="flex items-center gap-2.5">
            <InitialsBadge name={member.fullName} />
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold">{member.fullName}</p>
              <p className="break-all text-muted">
                {member.email} · {phone}
              </p>
            </div>
          </div>
        </td>
        <td className="px-2 py-1.5 font-mono text-[10px] text-muted">{member.iqama || table.missing}</td>
        <td className="px-2 py-1.5">
          <PlanBadge plan={member.plan} />
        </td>
        <td className="px-2 py-1.5">
          <p className="font-semibold">{expiry}</p>
          <p className="text-[10px] text-muted">{timeLeft}</p>
        </td>
        <td className="px-2 py-1.5">
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </td>
        <td className="py-1.5 pl-2 pr-3 text-right">
          <RowActions member={member} directory={directory} />
          {open && <RowPanel member={member} directory={directory} />}
        </td>
      </tr>
    </>
  );
}
