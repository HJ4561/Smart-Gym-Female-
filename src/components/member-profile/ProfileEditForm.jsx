// Import shared pieces.
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Spinner from '../ui/Spinner';
import FormAlert from '../ui/FormAlert';
import ProfileAvatarField from './ProfileAvatarField';
// Import texts and helpers.
import { profileText } from '../../data/member/profile';
import { PROFILE_BIRTH_DATE_MIN } from '../../schemas/profileEdit.schema';
import { getGymDateText } from '../../utils/formatSessionTime';

// Dialog that opens above the summary card; it shows the loading state, the failure state or the fields, and all logic comes from useProfileEdit.
export default function ProfileEditForm({ edit, member }) {
  // Read the texts of the form.
  const text = profileText.edit;
  const { fields, placeholders, retryIcon: RetryIcon } = text;
  // Pull the pieces of the hook that the markup needs.
  const { form, onSubmit, loadStatus, user, busy, canSave, serverError } = edit;
  const { register, formState } = form;
  const { errors } = formState;

  // Render the dialog with the state of the request or the form itself.
  return (
    <Modal title={text.title} description={text.description} size="md" onClose={edit.close} locked={busy}>
        {/* The current details are being read. */}
        {(loadStatus === 'idle' || loadStatus === 'loading') && (
          <p role="status" className="flex items-center justify-center gap-2 rounded-2xl bg-alabaster p-4 text-xs text-muted">
            <Spinner className="size-4 text-gold" />
            {text.loadingLabel}
          </p>
        )}

        {/* The current details could not be read; the card above keeps working. */}
        {loadStatus === 'error' && (
          <div role="alert" className="flex flex-col items-start gap-2 rounded-2xl bg-red-50 p-3 text-xs text-red-700">
            <p>{text.loadErrorMessage}</p>
            <Button type="button" size="xs" variant="dark" onClick={edit.retryLoad} icon={<RetryIcon aria-hidden="true" />}>
              {text.retryLabel}
            </Button>
          </div>
        )}

        {/* The fields appear once the current details are known. */}
        {loadStatus === 'ready' && (
          <form onSubmit={onSubmit} noValidate className="grid gap-2.5 sm:grid-cols-2">
            <Input id="profile-first-name" rule={{ kind: 'personName', maxLength: 150 }} label={fields.firstName} autoComplete="given-name" placeholder={placeholders.firstName} disabled={busy} error={errors.firstName?.message} {...register('firstName')} />
            <Input id="profile-last-name" rule={{ kind: 'personName', maxLength: 150 }} label={fields.lastName} autoComplete="family-name" placeholder={placeholders.lastName} disabled={busy} error={errors.lastName?.message} {...register('lastName')} />
            {/* The email is shown as plain text because the member cannot change it. */}
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[11px] font-semibold text-charcoal">{fields.email}</span>
              <p className="truncate rounded-md bg-alabaster px-3 py-2 text-xs text-charcoal/80">{user?.email || member.email}</p>
              <p className="text-[11px] text-muted">{text.emailHint}</p>
            </div>
            <Input id="profile-phone" rule="phone" label={fields.phone} optional type="tel" autoComplete="tel" placeholder={placeholders.phone} disabled={busy} error={errors.phone?.message} {...register('phone')} />
            <Input
              id="profile-date-of-birth"
              label={fields.dateOfBirth}
              optional
              type="date"
              autoComplete="bday"
              min={PROFILE_BIRTH_DATE_MIN}
              max={getGymDateText()}
              disabled={busy}
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />
            <ProfileAvatarField
              id="profile-photo"
              name={member.fullName}
              currentPhotoUrl={member.photoUrl}
              file={edit.file}
              error={edit.photoError}
              disabled={busy}
              onChoose={edit.chooseFile}
              onClear={edit.clearFile}
            />
            {/* Sentence of a refusal that belongs to no field. */}
            <FormAlert status={serverError ? 'error' : 'idle'} message={serverError} className="sm:col-span-2" />
            <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
              <Button type="button" size="sm" variant="soft" disabled={busy} onClick={edit.close}>
                {text.cancelLabel}
              </Button>
              <Button type="submit" size="sm" disabled={!canSave || busy} icon={busy ? <Spinner className="size-3.5" /> : undefined}>
                {busy ? text.savingLabel : text.saveLabel}
              </Button>
            </div>
          </form>
        )}

        {/* While the details load or fail, the panel can still be closed. */}
        {loadStatus !== 'ready' && (
          <div className="flex justify-end">
            <Button type="button" size="sm" variant="soft" onClick={edit.close}>
              {text.cancelLabel}
            </Button>
          </div>
        )}
    </Modal>
  );
}
