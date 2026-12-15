// Import the number reader, the whole number reader and the form texts.
import { toNumber } from './buildDashboardModel';
import { parseWhole } from './parseFormNumber';
import { adminShopCategoriesText } from '../data/admin/shopCategories';
import { readApprovalState } from './readApprovalState';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const CATEGORY_FIELD_KEYS = { name: 'name', icon: 'icon', description: 'description', displayOrder: 'display_order' };

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build the plain category of the screen from one backend category; it never throws for missing or wrongly typed fields.
export function buildShopCategory(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    id: source.id ?? null,
    key: toText(source.key),
    name: toText(source.name),
    icon: toText(source.icon),
    description: toText(source.description),
    displayOrder: toNumber(source.display_order),
    active: source.is_active !== false,
    productCount: toNumber(source.products),
    ...readApprovalState(source),
  };
}

// Turn a category into the text draft that fills the form fields.
export function buildCategoryDraft(category) {
  if (!category) return { name: '', icon: '', description: '', displayOrder: '' };
  return { name: category.name, icon: category.icon, description: category.description, displayOrder: String(category.displayOrder) };
}

// Check the draft of the category form; the display order is only checked in edit mode.
// The result is { error: { field: text } } or { values }.
export function parseCategoryDraft(draft, { mode = 'add' } = {}) {
  const { limits, errors: texts } = adminShopCategoriesText.form;
  const errors = {};
  const name = draft.name.trim();
  const icon = draft.icon.trim();
  const description = draft.description.trim();

  if (!name) errors.name = texts.nameRequired;
  else if (name.length > limits.name) errors.name = texts.nameLong;
  if (icon.length > limits.icon) errors.icon = texts.iconLong;
  if (description.length > limits.description) errors.description = texts.descriptionLong;

  // The display order exists in edit mode only and must be a whole number from zero.
  let displayOrder;
  if (mode === 'edit') {
    displayOrder = parseWhole(draft.displayOrder);
    if (displayOrder === null) errors.displayOrder = texts.orderInvalid;
  }

  if (Object.keys(errors).length) return { error: errors };
  return { values: mode === 'edit' ? { name, icon, description, displayOrder } : { name, icon, description } };
}

// Build the backend body of a category from validated values.
// Without an original category the create body is built and empty optional fields are left out; with one, only changed fields are included.
export function buildShopCategoryBody(values, original) {
  if (!original) {
    const body = { name: values.name };
    if (values.icon) body.icon = values.icon;
    if (values.description) body.description = values.description;
    return body;
  }
  const changes = {};
  if (values.name !== original.name) changes.name = values.name;
  if (values.icon !== original.icon) changes.icon = values.icon;
  if (values.description !== original.description) changes.description = values.description;
  if (values.displayOrder !== undefined && values.displayOrder !== original.displayOrder) changes.display_order = values.displayOrder;
  return changes;
}
