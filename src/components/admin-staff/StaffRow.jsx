// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import InitialsBadge from '../admin-shared/InitialsBadge';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminStaffText, formatShift } from '../../data/admin/staff';
import { humanizeCode } from '../../utils/humanizeCode';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Name of the member with an optional "(you)".
function StaffName({ member, self }) {
  // Read the label of the signed-in person.
  const { youLabel } = adminStaffText.table;
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
      {member.fullName}
      {self && <span className="font-semibold text-muted">{youLabel}</span>}
    </p>
  );
}

// Pill with the working time; members without hours see an amber pill and the others an icon that follows the time of day.
function ShiftPill({ member }) {
  // Read the icons of the shift pill.
  const { morningIcon: MorningIcon, eveningIcon: EveningIcon, dayIcon: DayIcon } = adminStaffText.table;
  // Members without hours need attention.
  if (!member.shiftStart || !member.shiftEnd) {
    return (
      <StatusPill tone="warning" icon={DayIcon}>
        {formatShift(member)}
      </StatusPill>
    );
  }
  // The icon follows the start of the shift: sun in the early morning, moon from the afternoon and a clock in between.
  const startHour = Number(member.shiftStart.slice(0, 2));
  const Icon = startHour <= 7 ? MorningIcon : startHour >= 14 ? EveningIcon : DayIcon;
  return (
    <StatusPill tone="neutral" icon={Icon} className="normal-case tracking-normal">
      {formatShift(member)}
    </StatusPill>
  );
}

// Status pill of a member; a status that is not listed shows its readable text on a neutral pill.
function StaffStatus({ member }) {
  const status = adminStaffText.statuses[member.status];
  return status ? <StatusPill tone={status.tone}>{status.label}</StatusPill> : <StatusPill tone="neutral">{humanizeCode(member.status)}</StatusPill>;
}

// Admin sign-in state: the last sign-in, a pending invitation or a dash for members who cannot sign in, plus a warning while the two-step verification is not set up.
function SignInState({ member }) {
  // Read the texts of the sign-in state.
  const { lastLabel, invitedLabel, noTwoFactorLabel, emptyValue } = adminStaffText.table.signIn;
  // Members without a sign-in show a dash.
  if (!member.canSignIn) return <span className="text-muted">{emptyValue}</span>;
  return (
    <div className="flex flex-col items-start gap-0.5">
      <span className="text-[10px] font-semibold">{member.lastLogin ? `${lastLabel} ${formatSessionMoment(member.lastLogin) || member.lastLogin}` : invitedLabel}</span>
      {!member.twoFactorEnabled && <StatusPill tone="warning">{noTwoFactorLabel}</StatusPill>}
    </div>
  );
}

// Three-dot menu with the edit, leave, suspend, sign-in, 2-step reset and delete actions; the own row cannot change its role or status and has no 2-step reset.
function StaffActions({ member, self, busy, canSendSignIn, onEdit, onStartLeave, onEndLeave, onSuspend, onReinstate, onSignIn, onResetTwoFactor, onDelete }) {
  // Read the labels and icons of the actions.
  const { editLabel, editIcon, leaveLabel, leaveIcon, backLabel, backIcon, suspendLabel, suspendIcon, reinstateLabel, reinstateIcon, signInLabel, signInIcon, resetTwoFactorLabel, resetTwoFactorIcon, deleteLabel, deleteIcon, selfHint } = adminStaffText.table;
  const onLeaveOrActive = member.status === 'active' || member.status === 'off_shift';
  // Entries that fit the state of the member; the own row cannot change its status.
  const items = [
    { key: 'edit', ariaLabel: `${editLabel} ${member.fullName}`, label: editLabel, icon: editIcon, onSelect: () => onEdit(member) },
    onLeaveOrActive && { key: 'leave', ariaLabel: `${leaveLabel}: ${member.fullName}`, label: leaveLabel, icon: leaveIcon, disabled: self, title: self ? selfHint : undefined, onSelect: () => onStartLeave(member) },
    member.status === 'on_leave' && { key: 'back', ariaLabel: `${backLabel}: ${member.fullName}`, label: backLabel, icon: backIcon, disabled: self, title: self ? selfHint : undefined, onSelect: () => onEndLeave(member) },
    member.status === 'suspended'
      ? { key: 'reinstate', ariaLabel: `${reinstateLabel}: ${member.fullName}`, label: reinstateLabel, icon: reinstateIcon, disabled: self, title: self ? selfHint : undefined, onSelect: () => onReinstate(member) }
      : { key: 'suspend', ariaLabel: `${suspendLabel}: ${member.fullName}`, label: suspendLabel, icon: suspendIcon, disabled: self, title: self ? selfHint : undefined, onSelect: () => onSuspend(member) },
    canSendSignIn && { key: 'sign-in', ariaLabel: `${signInLabel}: ${member.fullName}`, label: signInLabel, icon: signInIcon, onSelect: () => onSignIn(member) },
    !self && { key: 'reset-2fa', ariaLabel: `${resetTwoFactorLabel}: ${member.fullName}`, label: resetTwoFactorLabel, icon: resetTwoFactorIcon, onSelect: () => onResetTwoFactor(member) },
    !self && { key: 'delete', ariaLabel: `${deleteLabel}: ${member.fullName}`, label: deleteLabel, icon: deleteIcon, danger: true, onSelect: () => onDelete(member) },
  ];
  return (
    <div className="flex flex-col items-end gap-1">
      <RowActionsMenu name={member.fullName} items={items} busy={busy} />
      {self && <p className="text-[10px] text-muted">{selfHint}</p>}
    </div>
  );
}

// One staff member, rendered as a table row on tablets and desktops and as a card on phones; "confirmSlot" holds the open question.
export default function StaffRow({ member, variant, self, busy, canSendSignIn, handlers, confirmSlot }) {
  // Read the number of table columns.
  const { columns } = adminStaffText.table;
  const contact = member.phone ? `${member.email} · ${member.phone}` : member.email;
  const actions = <StaffActions member={member} self={self} busy={busy} canSendSignIn={canSendSignIn} {...handlers} />;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          <InitialsBadge name={member.fullName} />
          <div className="min-w-0 flex-1">
            <StaffName member={member} self={self} />
            <p className="break-all text-muted">{contact}</p>
          </div>
          <StaffStatus member={member} />
        </div>
        <p>
          <span className="font-bold">{member.roleLabel}</span> <span className="text-muted">· {member.departmentLabel}</span>
        </p>
        <ShiftPill member={member} />
        <SignInState member={member} />
        {actions}
        {confirmSlot}
      </li>
    );
  }

  // Render a table row for larger screens, followed by a row for the open question; the department moves under the role below the extra-large breakpoint.
  return (
    <>
      <tr className={tableRowClass}>
        <td className="py-1.5 pl-3 pr-2">
          <div className="flex items-center gap-2.5">
            <InitialsBadge name={member.fullName} />
            <div className="min-w-0">
              <StaffName member={member} self={self} />
              <p className="break-all text-muted">{contact}</p>
            </div>
          </div>
        </td>
        <td className="px-2 py-1.5">
          <p className="font-bold">{member.roleLabel}</p>
          <p className="text-[10px] text-muted xl:hidden">{member.departmentLabel}</p>
        </td>
        <td className="hidden px-2 py-1.5 font-semibold xl:table-cell">{member.departmentLabel}</td>
        <td className="px-2 py-1.5">
          <ShiftPill member={member} />
        </td>
        <td className="px-2 py-1.5">
          <StaffStatus member={member} />
          <div className="mt-1 xl:hidden">
            <SignInState member={member} />
          </div>
        </td>
        <td className="hidden px-2 py-1.5 xl:table-cell">
          <SignInState member={member} />
        </td>
        <td className="py-1.5 pl-2 pr-3">{actions}</td>
      </tr>
      {confirmSlot && (
        <tr>
          <td colSpan={columns.length} className="px-3 pb-2">
            {confirmSlot}
          </td>
        </tr>
      )}
    </>
  );
}
