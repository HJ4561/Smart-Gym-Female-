// Import React state.
import { useState } from 'react';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import SmartImage from '../ui/SmartImage';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts and helpers.
import { adminFacilitiesText } from '../../data/admin/facilities';
import { FACILITY_FIELD_KEYS, buildFacilityDraft, parseFacilityDraft } from '../../utils/buildAdminFacilityModel';
import { cn } from '../../utils/cn';

// Photo of the facility with its status text in the corner; a plain tile stands in when there is no photo or when it fails to load.
function FacilityPhoto({ facility }) {
  // Read the fallback icon and the colour of the status dot.
  const { card, statuses } = adminFacilitiesText;
  const { imageFallbackIcon: FallbackIcon } = card;
  const dot = statuses.find((status) => status.id === facility.statusTone)?.dot;
  // True once the browser could not load the photo.
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative h-36 shrink-0 sm:h-auto sm:w-[36%]">
      {facility.imageUrl && !failed ? (
        <span onErrorCapture={() => setFailed(true)} className="block size-full">
          <SmartImage src={facility.imageUrl} alt={`${facility.name}, ${facility.category}`} />
        </span>
      ) : (
        <span aria-hidden="true" className="grid size-full place-items-center bg-gold-soft/60 text-4xl text-gold-dark">
          <FallbackIcon />
        </span>
      )}
      {facility.statusText && (
        <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-charcoal/80 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur">
          <span aria-hidden="true" className={cn('size-1.5 rounded-full', dot)} />
          {facility.statusText}
        </span>
      )}
    </div>
  );
}

// Card of one facility: photo, pills, the live status select, price and capacity fields, the two switches, the save button and the button of the details and photo.
export default function FacilityCard({ facility, index, saving, opening, refusal, onSave, onEdit }) {
  // Read the texts and icons of the card.
  const { card, statuses } = adminFacilitiesText;
  const { onWebsiteIcon: WebsiteIcon, editIcon: EditIcon } = card;
  // Values of the controls, kept as text until they are saved, and the messages of the local checks.
  const [draft, setDraft] = useState(() => buildFacilityDraft(facility));
  const [errors, setErrors] = useState({});
  // The controls start again from the card whenever the saved facility changes; an unchanged card keeps what was typed.
  const signature = JSON.stringify(facility);
  const [lastSignature, setLastSignature] = useState(signature);
  if (signature !== lastSignature) {
    setLastSignature(signature);
    setDraft(buildFacilityDraft(facility));
    setErrors({});
  }

  // Whether anything differs from the saved facility.
  const dirty = JSON.stringify(draft) !== JSON.stringify(buildFacilityDraft(facility));
  // Message of a control: the local check first, then the message of the backend.
  const errorOf = (field) => errors[field] || refusal.fieldErrors[FACILITY_FIELD_KEYS[field]] || '';
  const ids = { price: `price-${facility.id}`, capacity: `capacity-${facility.id}`, tone: `tone-${facility.id}` };

  // Change one control of the draft and clear the previous checks.
  const change = (field, value) => {
    setErrors({});
    setDraft((current) => ({ ...current, [field]: value }));
  };

  // Validate the draft and hand it over for saving.
  const handleSave = () => {
    const parsed = parseFacilityDraft(draft);
    if (parsed.error) {
      setErrors(parsed.error);
      return;
    }
    setErrors({});
    onSave(facility, parsed.values);
  };

  // Render the photo on the left (above on phones) and the details on the right.
  return (
    <Reveal from={index % 2 === 0 ? 'left' : 'right'} distance={40} duration={0.6}>
      <PanelCard as="article" aria-label={facility.name} className="flex h-full flex-col overflow-hidden p-0 sm:flex-row sm:p-0">
        <FacilityPhoto facility={facility} />
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-3.5">
          <div>
            <h2 className="text-sm font-extrabold leading-tight sm:text-base">{facility.name}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {facility.active ? (
                <StatusPill tone="success" icon={WebsiteIcon}>
                  {card.onWebsiteLabel}
                </StatusPill>
              ) : (
                <StatusPill tone="muted">{card.hiddenLabel}</StatusPill>
              )}
              <StatusPill tone={facility.bookable ? 'success' : 'muted'}>{facility.bookable ? card.bookableLabel : card.notBookableLabel}</StatusPill>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              {[facility.category, facility.location].filter(Boolean).join(' · ')} · {facility.members} {card.membersSuffix}
            </p>
          </div>

          <AdminField id={ids.tone} rule="choice" label={card.statusLabel} error={errorOf('tone')}>
            <select value={draft.tone} onChange={(event) => change('tone', event.target.value)} disabled={saving} className={adminControlClass}>
              {statuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.label}
                </option>
              ))}
            </select>
          </AdminField>

          <div className="grid grid-cols-2 gap-2">
            <AdminField id={ids.price} rule={{ kind: 'money', maxLength: 9, max: card.maxPrice }} label={card.priceLabel} error={errorOf('price')}>
              <input type="text" inputMode="decimal" value={draft.price} onChange={(event) => change('price', event.target.value)} disabled={saving} className={adminControlClass} />
            </AdminField>
            <AdminField id={ids.capacity} rule={{ kind: 'integer', maxLength: 5 }} label={card.capacityLabel} error={errorOf('capacity')}>
              <input type="text" inputMode="numeric" value={draft.capacity} onChange={(event) => change('capacity', event.target.value)} disabled={saving} className={adminControlClass} />
            </AdminField>
          </div>

          {refusal.error && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {refusal.error}
            </p>
          )}

          <div className="mt-auto flex flex-col gap-2 border-t border-gold-soft/70 pt-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <input type="checkbox" checked={draft.bookable} onChange={(event) => change('bookable', event.target.checked)} disabled={saving} className="size-4 accent-gold" />
                  {card.bookableField}
                </label>
                <label className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <input type="checkbox" checked={draft.active} onChange={(event) => change('active', event.target.checked)} disabled={saving} className="size-4 accent-gold" />
                  {card.websiteField}
                </label>
              </div>
              <Button type="button" size="xs" disabled={!dirty || saving} onClick={handleSave} aria-label={`${card.saveLabel}: ${facility.name}`} className="uppercase tracking-wide">
                {saving ? card.savingLabel : card.saveLabel}
              </Button>
            </div>
            <Button type="button" variant="soft" size="xs" disabled={opening || saving} onClick={() => onEdit(facility)} aria-label={`${card.editLabel}: ${facility.name}`} icon={<EditIcon aria-hidden="true" className="size-3.5" />} className="w-full uppercase tracking-wide">
              {opening ? card.openingLabel : card.editLabel}
            </Button>
          </div>
        </div>
      </PanelCard>
    </Reveal>
  );
}
