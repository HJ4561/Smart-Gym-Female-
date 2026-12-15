// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import AdminField, { adminControlClass, adminTextareaClass } from '../admin-shared/AdminField';
import CoachPhotoField from './CoachPhotoField';
// Import texts.
import { coachProfileText } from '../../data/coach/profile';

// The "Public profile" card: the photo, the fields that members see, the read-only rating, the verified pill and the save button.
export default function CoachProfileCard({ form }) {
  // Read the texts of the card.
  const { card, fields, limits, pending } = coachProfileText;
  const { icon: Icon, verifiedIcon: VerifiedIcon } = card;
  const { profile, draft, fieldErrors, saving } = form;
  // Change handler of a text control.
  const change = (field) => (event) => form.setField(field, event.target.value);
  // Submit the form: the checks and the request run in the hook.
  const handleSubmit = (event) => {
    event.preventDefault();
    form.save();
  };

  // Names of the fields that wait for approval, written as one phrase.
  const waiting = profile.pendingFields.map((key) => pending.fieldLabels[key] ?? key.replace(/_/g, ' ')).join(', ');

  // Render the heading, the photo and the form.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard as="section" aria-label={card.eyebrow} className="flex flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-xl text-gold-dark">
              <Icon />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{card.eyebrow}</p>
              <h2 className="text-base font-extrabold sm:text-lg">{card.title}</h2>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-muted">
              {card.ratingLabel}: <span className="text-charcoal">{profile.rating.toFixed(1)}</span> ({profile.reviews} {card.reviewsSuffix})
            </span>
            {profile.verified && (
              <StatusPill tone="success" icon={VerifiedIcon}>
                {card.verifiedLabel}
              </StatusPill>
            )}
          </div>
        </header>

        {waiting && (
          <div role="status" className="rounded-xl bg-gold-soft px-3 py-2 text-[11px] leading-relaxed sm:text-xs">
            <p className="font-extrabold text-gold-deep">{pending.title}</p>
            <p className="text-charcoal">{pending.description(waiting)}</p>
          </div>
        )}

        <CoachPhotoField name={profile.fullName} photoUrl={profile.photoUrl} uploading={form.uploading} error={form.photoError} onChoose={form.uploadPhoto} />

        <FormAlert status={form.notice.status} message={form.notice.message} />
        <FormAlert status={form.formError ? 'error' : 'idle'} message={form.formError} />
        <form onSubmit={handleSubmit} noValidate aria-label={card.eyebrow} className="grid gap-2.5 sm:grid-cols-2">
          <AdminField id="coach-first-name" rule={{ kind: 'personName', maxLength: limits.name }} label={fields.firstName} error={fieldErrors.firstName}>
            <input type="text" value={draft.firstName} onChange={change('firstName')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-last-name" rule={{ kind: 'personName', maxLength: limits.name }} label={fields.lastName} error={fieldErrors.lastName}>
            <input type="text" value={draft.lastName} onChange={change('lastName')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-phone" rule={{ kind: 'phone' }} label={fields.phone} error={fieldErrors.phone}>
            <input type="tel" value={draft.phone} onChange={change('phone')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-years" rule={{ kind: 'integer', maxLength: 2, max: limits.maxYears }} label={fields.yearsExperience} error={fieldErrors.yearsExperience}>
            <input type="text" inputMode="numeric" value={draft.yearsExperience} onChange={change('yearsExperience')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-title" rule={{ kind: 'title', maxLength: limits.title }} label={fields.title} required error={fieldErrors.title}>
            <input type="text" value={draft.title} onChange={change('title')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-credentials" rule={{ kind: 'title', maxLength: limits.title }} label={fields.credentials} error={fieldErrors.credentials}>
            <input type="text" value={draft.credentials} onChange={change('credentials')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-specialties" rule={{ kind: 'title', maxLength: limits.specialtiesField }} label={fields.specialties} hint={fields.specialtiesHint} error={fieldErrors.specialties} className="sm:col-span-2">
            <input type="text" value={draft.specialties} onChange={change('specialties')} disabled={saving} className={adminControlClass} />
          </AdminField>
          <AdminField id="coach-bio" rule={{ kind: 'multiline', maxLength: limits.bio }} label={fields.bio} error={fieldErrors.bio} className="sm:col-span-2">
            <textarea rows={4} value={draft.bio} onChange={change('bio')} disabled={saving} className={adminTextareaClass} />
          </AdminField>
          <div className="sm:col-span-2">
            <Button type="submit" size="sm" disabled={saving || !form.dirty}>
              {saving ? card.savingLabel : card.saveLabel}
            </Button>
          </div>
        </form>
      </PanelCard>
    </Reveal>
  );
}
