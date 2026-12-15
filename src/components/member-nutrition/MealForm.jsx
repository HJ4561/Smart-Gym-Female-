// Import shared pieces.
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
// Import the texts.
import { nutritionText } from '../../data/member/nutrition';
import { kcalFromMacros } from '../../schemas/mealLog.schema';
import { t as tr } from '../../i18n/translate';

// Compact form that logs one meal; empty calories are worked out from the macros.
export default function MealForm({ form, onSubmit, onCancel, submitting }) {
  // Read the texts and icons of the form.
  const { logLabel, saveLabel, savingLabel, cancelLabel, cancelIcon: CancelIcon, nameLabel, namePlaceholder, typeLabel, types, caloriesLabel, caloriesPlaceholder, proteinLabel, carbsLabel, fatLabel, macroPlaceholder, kcalNote } = nutritionText.meals;
  const { register, formState, watch } = form;
  const { errors } = formState;
  // What the macros add up to, shown while the calories field is empty.
  const [calories, protein, carbs, fat] = watch(['calories', 'protein', 'carbs', 'fat']);
  const worked = kcalFromMacros({ protein, carbs, fat });

  // Render the dialog with the fields and the two buttons.
  return (
    <Modal title={logLabel} size="md" onClose={onCancel} locked={submitting}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2.5">
        <Input id="meal-name" rule={{ kind: 'text', maxLength: 200 }} label={nameLabel} placeholder={namePlaceholder} error={errors.name?.message} {...register('name')} />
        <Select id="meal-type" label={typeLabel} options={types.map(({ value, label }) => ({ value, label }))} error={errors.type?.message} {...register('type')} />
        <Input id="meal-calories" label={caloriesLabel} rule={{ kind: 'integer', maxLength: 4 }} placeholder={caloriesPlaceholder} error={errors.calories?.message} {...register('calories')} />
        <div className="grid grid-cols-3 gap-2">
          <Input id="meal-protein" label={proteinLabel} rule={{ kind: 'decimal', decimals: 1, maxLength: 6 }} placeholder={macroPlaceholder} error={errors.protein?.message} {...register('protein')} />
          <Input id="meal-carbs" label={carbsLabel} rule={{ kind: 'decimal', decimals: 1, maxLength: 6 }} placeholder={macroPlaceholder} error={errors.carbs?.message} {...register('carbs')} />
          <Input id="meal-fat" label={fatLabel} rule={{ kind: 'decimal', decimals: 1, maxLength: 6 }} placeholder={macroPlaceholder} error={errors.fat?.message} {...register('fat')} />
        </div>
        <p className="text-[10px] text-muted">
          {String(calories ?? '').trim() === '' && worked > 0 ? tr(`${kcalNote} ≈ ${worked} kcal`) : kcalNote}
        </p>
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
