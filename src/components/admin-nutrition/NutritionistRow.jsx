// Import React state.
import { useState } from 'react';
// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SmartImage from '../ui/SmartImage';
import InitialsBadge from '../admin-shared/InitialsBadge';
import RowActionsMenu from '../admin-shared/RowActionsMenu';
// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { formatMoney } from '../../utils/formatMoney';
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';


// Round photo of a nutritionist; the initials stand in when there is no photo or when the photo address fails to load.
function NutritionistAvatar({ item }) {
  // True once the browser could not load the photo.
  const [failed, setFailed] = useState(false);
  if (!item.photoUrl || failed) return <InitialsBadge name={item.fullName} />;
  // The capture handler also sees the error of the image inside.
  return (
    <span onErrorCapture={() => setFailed(true)} className="block size-7 shrink-0 overflow-hidden rounded-full bg-gold-soft">
      <SmartImage src={item.photoUrl} alt={item.fullName} width={28} height={28} className="size-full object-cover" />
    </span>
  );
}

// Up to two specialty pills and "+n" for the rest.
function Specialties({ item }) {
  // Read how many pills fit.
  const { maxSpecialties } = adminNutritionText.nutritionists.table;
  if (item.specialties.length === 0) return null;
  const shown = item.specialties.slice(0, maxSpecialties);
  const rest = item.specialties.length - shown.length;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {shown.map((entry) => (
        <StatusPill key={entry} tone="neutral" className="normal-case tracking-normal">
          {entry}
        </StatusPill>
      ))}
      {rest > 0 && <span className="text-[10px] font-semibold text-muted">+{rest}</span>}
    </div>
  );
}

// Status pills of a nutritionist: verified or unverified, and whether new clients are accepted.
function NutritionistStatus({ item }) {
  // Read the pill definitions.
  const { statuses } = adminNutritionText.nutritionists;
  const verification = item.verified ? statuses.verified : statuses.unverified;
  const availability = item.accepting ? statuses.taking : statuses.notTaking;
  return (
    <div className="flex flex-wrap items-center gap-1">
      <StatusPill tone={verification.tone}>{verification.label}</StatusPill>
      <StatusPill tone={availability.tone}>{availability.label}</StatusPill>
    </div>
  );
}

// Three-dot menu with the edit, verify or unverify and taking clients actions of a nutritionist.
function NutritionistActions({ item, busy, onEdit, onToggleVerified, onToggleAccepting }) {
  // Read the labels and icons of the actions.
  const { editLabel, editIcon, verifyLabel, verifyIcon, unverifyLabel, unverifyIcon, takingLabel, takingIcon, notTakingLabel, notTakingIcon } = adminNutritionText.nutritionists.table;
  // Each entry names the state that choosing it switches to.
  const items = [
    { key: 'edit', ariaLabel: `${editLabel} ${item.fullName}`, label: editLabel, icon: editIcon, onSelect: () => onEdit(item) },
    { key: 'verify', ariaLabel: `${item.verified ? unverifyLabel : verifyLabel} ${item.fullName}`, label: item.verified ? unverifyLabel : verifyLabel, icon: item.verified ? unverifyIcon : verifyIcon, onSelect: () => onToggleVerified(item) },
    { key: 'accepting', ariaLabel: `${item.accepting ? notTakingLabel : takingLabel}: ${item.fullName}`, label: item.accepting ? notTakingLabel : takingLabel, icon: item.accepting ? notTakingIcon : takingIcon, onSelect: () => onToggleAccepting(item) },
  ];
  return (
    <div className="flex justify-end">
      <RowActionsMenu name={item.fullName} items={items} busy={busy} />
    </div>
  );
}

// One nutritionist, rendered as a table row on tablets and desktops and as a card on phones.
export default function NutritionistRow({ item, variant, busy, onEdit, onToggleVerified, onToggleAccepting }) {
  // Read the shared texts of the table.
  const { rateSuffix, currency, activePlans } = adminNutritionText.nutritionists.table;
  // The rate is shown only when the backend knows it.
  const rate = item.hourlyRate === null ? '' : `${currency} ${formatMoney(item.hourlyRate)} ${rateSuffix}`;
  // Title and credentials share one line.
  const subtitle = [item.title, item.credentials].filter(Boolean).join(' · ');
  // The number of active plans is shown only when the backend sends it.
  const plans = item.activePlans === null ? '' : activePlans(item.activePlans);
  const actions = <NutritionistActions item={item} busy={busy} onEdit={onEdit} onToggleVerified={onToggleVerified} onToggleAccepting={onToggleAccepting} />;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-start gap-2.5">
          <NutritionistAvatar item={item} />
          <div className="min-w-0 flex-1">
            <p className="text-[10.5px] font-bold">{item.fullName}</p>
            {subtitle && <p className="text-muted">{subtitle}</p>}
            {plans && <p className="font-semibold text-gold-dark">{plans}</p>}
            <p className="break-all text-muted">{item.email}</p>
          </div>
          {rate && <p className="shrink-0 font-semibold">{rate}</p>}
        </div>
        <Specialties item={item} />
        <NutritionistStatus item={item} />
        {actions}
      </li>
    );
  }

  // Render a table row for larger screens; the email moves under the name below the extra-large breakpoint.
  return (
    <tr className={tableRowClass}>
      <td className="py-1.5 pl-3 pr-2">
        <div className="flex items-center gap-2.5">
          <NutritionistAvatar item={item} />
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold">{item.fullName}</p>
            {subtitle && <p className="text-muted">{subtitle}</p>}
            {plans && <p className="font-semibold text-gold-dark">{plans}</p>}
            <p className="break-all text-muted xl:hidden">{item.email}</p>
          </div>
        </div>
      </td>
      <td className="hidden break-all px-2 py-1.5 text-muted xl:table-cell">{item.email}</td>
      <td className="px-2 py-1.5">
        <Specialties item={item} />
      </td>
      <td className="whitespace-nowrap px-2 py-1.5 font-semibold">{rate}</td>
      <td className="px-2 py-1.5">
        <NutritionistStatus item={item} />
      </td>
      <td className="py-1.5 pl-2 pr-3">{actions}</td>
    </tr>
  );
}
