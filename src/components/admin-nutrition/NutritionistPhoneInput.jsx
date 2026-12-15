// Import the shared control look and the class merging helper.
import { adminControlClass } from '../admin-shared/AdminField';
import { cn } from '../../utils/cn';
// Import texts.
import { adminNutritionText } from '../../data/admin/nutrition';

// Phone input with a fixed country code in front of it.
// The field wrapper hands the id, the accessibility attributes and the guarded handlers over as props; all of them belong to the input.
export default function NutritionistPhoneInput({ className, ...inputProps }) {
  // Read the country code and the placeholder.
  const { phonePrefix, phonePlaceholder } = adminNutritionText.nutritionists.form;

  // Render the code and the input as one joined control.
  return (
    <div dir="ltr" className="flex">
      <span className="inline-flex h-8 shrink-0 items-center rounded-l-md border border-r-0 border-charcoal/15 bg-alabaster px-3 text-xs font-semibold text-charcoal">{phonePrefix}</span>
      <input type="tel" placeholder={phonePlaceholder} {...inputProps} className={cn(adminControlClass, 'rounded-l-none', className)} />
    </div>
  );
}
