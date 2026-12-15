// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Spinner from '../ui/Spinner';
import PanelCard from '../member-shared/PanelCard';
// Import the sections of the form.
import WalkInPhotoField from './WalkInPhotoField';
import WalkInPlanFields from './WalkInPlanFields';
import WalkInPaymentFields from './WalkInPaymentFields';
// Import texts.
import { genderOptions } from '../../data/join';
import { deskWalkInText } from '../../data/desk/walkIn';

// Title of one section of the form.
function SectionTitle({ children }) {
  return <h2 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">{children}</h2>;
}

// Form that signs up a person at the desk: details, photo, plan, payment and the button that adds the member.
export default function WalkInForm({ walkIn }) {
  // Read the texts of the form.
  const { sections, fields, submit: submitText } = deskWalkInText;
  const { register, formState: { errors } } = walkIn.form;
  const SubmitIcon = submitText.icon;

  // Render the sections inside one form.
  return (
    <form onSubmit={walkIn.submit} noValidate aria-label={deskWalkInText.header.title} className="flex flex-col gap-3">
      <PanelCard className="flex flex-col gap-2.5">
        <SectionTitle>{sections.details}</SectionTitle>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <Input id="walk-in-iqama" rule="iqama" label={fields.iqamaNumber.label} icon={fields.iqamaNumber.icon} inputMode="numeric" maxLength={10} placeholder={fields.iqamaNumber.placeholder} error={errors.iqamaNumber?.message} {...register('iqamaNumber')} />
          <Input id="walk-in-fullName" rule="personName" label={fields.fullName.label} icon={fields.fullName.icon} autoComplete="off" placeholder={fields.fullName.placeholder} error={errors.fullName?.message} {...register('fullName')} />
          <Input id="walk-in-email" rule="email" label={fields.email.label} icon={fields.email.icon} type="email" autoComplete="off" placeholder={fields.email.placeholder} error={errors.email?.message} {...register('email')} />
          <Input id="walk-in-phone" rule="saudiPhone" label={fields.phone.label} icon={fields.phone.icon} type="tel" autoComplete="off" placeholder={fields.phone.placeholder} error={errors.phone?.message} {...register('phone')} />
          <Input id="walk-in-age" rule={{ kind: 'integer', maxLength: 3, min: 1, max: 120 }} label={fields.age.label} icon={fields.age.icon} inputMode="numeric" maxLength={3} placeholder={fields.age.placeholder} error={errors.age?.message} {...register('age')} />
          <Select id="walk-in-gender" label={fields.gender.label} icon={fields.gender.icon} options={genderOptions} error={errors.gender?.message} {...register('gender')} />
        </div>
        <Input id="walk-in-address" rule={{ kind: 'text', maxLength: 150 }} label={fields.address.label} optional icon={fields.address.icon} autoComplete="off" placeholder={fields.address.placeholder} error={errors.address?.message} {...register('address')} />
      </PanelCard>

      <PanelCard className="flex flex-col gap-2.5">
        <SectionTitle>{sections.photo}</SectionTitle>
        <WalkInPhotoField photo={walkIn.photo} onChange={walkIn.changePhoto} error={walkIn.problems.photo} />
      </PanelCard>

      <PanelCard className="flex flex-col gap-2.5">
        <SectionTitle>{sections.plan}</SectionTitle>
        <WalkInPlanFields choice={walkIn.choice} onChange={walkIn.changeChoice} quote={walkIn.quote} error={walkIn.problems.plan} />
      </PanelCard>

      <PanelCard className="flex flex-col gap-2.5">
        <SectionTitle>{sections.payment}</SectionTitle>
        <WalkInPaymentFields payment={walkIn.payment} reference={walkIn.reference} onPaymentChange={walkIn.changePayment} onReferenceChange={walkIn.setReference} error={walkIn.problems.payment} />
      </PanelCard>

      <FormAlert status="error" message={walkIn.problems.message} />
      <div>
        <Button type="submit" disabled={walkIn.busy} icon={walkIn.busy ? <Spinner /> : <SubmitIcon aria-hidden="true" className="size-4" />} className="w-full sm:w-auto">
          {walkIn.busy ? submitText.busyLabel : submitText.label}
        </Button>
      </div>
    </form>
  );
}
