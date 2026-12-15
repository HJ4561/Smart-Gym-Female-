// Import shared pieces.
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
// Import the texts.
import { nutritionText } from '../../data/member/nutrition';

// Compact form that logs one meal; the calories are calculated from the macros.
export default function MealForm({ form, onSubmit, onCancel, submitting }) {
  // Read the texts and icons of the form.
  const { logLabel, saveLabel, savingLabel, cancelLabel, cancelIcon: CancelIcon, nameLabel, namePlaceholder, typeLabel, types, proteinLabel, carbsLabel, fatLabel, macroPlaceholder, kcalNote } = nutritionText.meals;
  const { register, formState } = form;
  const { errors } = formState;

  // Render the dialog with the fields and the two buttons.
  return (
    <Modal title={logLabel} size="md" onClose={onCancel} locked={submitting}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2.5">
        <Input id="meal-name" rule={{ kind: 'title', maxLength: 60 }} label={nameLabel} placeholder={namePlaceholder} error={errors.name?.message} {...register('name')} />
        <Select id="meal-type" label={typeLabel} options={types.map(({ value, label }) => ({ value, label }))} error={errors.type?.message} {...register('type')} />
        <div className="grid grid-cols-3 gap-2">
          <Input id="meal-protein" label={proteinLabel} rule={{ kind: 'integer', maxLength: 3 }} placeholder={macroPlaceholder} error={errors.protein?.message} {...register('protein')} />
          <Input id="meal-carbs" label={carbsLabel} rule={{ kind: 'integer', maxLength: 3 }} placeholder={macroPlaceholder} error={errors.carbs?.message} {...register('carbs')} />
          <Input id="meal-fat" label={fatLabel} rule={{ kind: 'integer', maxLength: 3 }} placeholder={macroPlaceholder} error={errors.fat?.message} {...register('fat')} />
        </div>
        <p className="text-[10px] text-muted">{kcalNote}</p>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={submitting} className="flex-1">
            {submitting ? savingLabel : saveLabel}
          </Button>
          <Button type="button" variant="soft" size="sm" onClick={onCancel} icon={<CancelIcon aria-hidden="true" />}>
            {cancelLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
