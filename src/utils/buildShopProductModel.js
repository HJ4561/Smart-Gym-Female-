// Import the number reader shared by the models, the form number readers and the form texts.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { adminShopProductsText } from '../data/admin/shopProducts';
import { readApprovalState } from './readApprovalState';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const PRODUCT_FIELD_KEYS = {
  name: 'name',
  sku: 'sku',
  categoryId: 'category_id',
  price: 'price',
  originalPrice: 'original_price',
  priceNote: 'price_note',
  stock: 'stock_quantity',
  description: 'description',
  active: 'is_active',
  photo: 'image',
};

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Read the stock quantity: the field stock_quantity first, then stock; the result is null when neither is a number.
function readStock(raw) {
  for (const key of ['stock_quantity', 'stock']) {
    const value = toNumber(raw[key], null);
    if (value !== null) return value;
  }
  return null;
}

// Build the plain product of the screen from one backend product; it never throws for missing or wrongly typed fields.
export function buildShopProduct(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  // The original price stays null when it is missing or unreadable.
  const originalPrice = source.original_price === null || source.original_price === undefined ? null : toNumber(source.original_price, null);
  return {
    id: source.id ?? null,
    name: toText(source.name),
    sku: toText(source.sku),
    description: toText(source.description),
    categoryId: source.category_id ?? null,
    categoryName: toText(source.category),
    imageUrl: toText(source.image_url),
    price: toNumber(source.price),
    originalPrice,
    priceNote: toText(source.price_note),
    stock: readStock(source),
    // A product is inactive when the backend says so with is_active or with a hidden flag.
    active: !(source.is_active === false || source.hidden === true),
    ...readApprovalState(source),
  };
}

// Build the six figures of the statistic tiles from the answer of the statistics endpoint.
export function buildShopStats(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const products = toNumber(source.products);
  const hidden = toNumber(source.hidden);
  return {
    // Products on sale are all products minus the hidden ones and never fall below zero.
    onSale: Math.max(0, products - hidden),
    low: toNumber(source.low_stock),
    out: toNumber(source.out_of_stock),
    hidden,
    waiting: toNumber(source.waiting_approval),
    toPrepare: toNumber(source.orders_to_prepare),
    orders: toNumber(source.orders_30d),
    sales: toNumber(source.sales_30d),
  };
}

// Build the backend body of a product from validated values.
// Without an original product the full body is built; with one, only the fields that changed are included.
export function buildShopProductBody(values, original) {
  const full = {
    name: values.name,
    sku: values.sku,
    category_id: values.categoryId,
    price: values.price,
    original_price: values.originalPrice ?? null,
    price_note: values.priceNote,
    stock_quantity: values.stock,
    description: values.description,
    is_active: values.active,
  };
  if (!original) return full;
  // Compare every field with the product as it was loaded and keep the ones that differ.
  const previous = {
    name: original.name,
    sku: original.sku,
    category_id: original.categoryId,
    price: original.price,
    original_price: original.originalPrice ?? null,
    price_note: original.priceNote,
    stock_quantity: original.stock,
    description: original.description,
    is_active: original.active,
  };
  return Object.fromEntries(Object.entries(full).filter(([key, value]) => value !== previous[key]));
}

// Turn a product into the text draft that fills the form fields.
export function buildProductDraft(product) {
  if (!product) {
    return { name: '', sku: '', categoryId: '', price: '', originalPrice: '', priceNote: '', stock: '', description: '', active: true };
  }
  return {
    name: product.name,
    sku: product.sku,
    categoryId: product.categoryId === null ? '' : String(product.categoryId),
    price: String(product.price),
    originalPrice: product.originalPrice === null ? '' : String(product.originalPrice),
    priceNote: product.priceNote,
    stock: product.stock === null ? '' : String(product.stock),
    description: product.description,
    active: product.active,
  };
}

// Check the draft of the product form; the result is { error: { field: text } } or { values } with numbers as numbers.
export function parseProductDraft(draft, categories = []) {
  const { limits, errors: texts } = adminShopProductsText.form;
  const errors = {};
  const name = draft.name.trim();
  const sku = draft.sku.trim();
  const priceNote = draft.priceNote.trim();
  const description = draft.description.trim();

  // Name and SKU are required and have a maximum length.
  if (!name) errors.name = texts.nameRequired;
  else if (name.length > limits.name) errors.name = texts.nameLong;
  if (!sku) errors.sku = texts.skuRequired;
  else if (sku.length > limits.sku) errors.sku = texts.skuLong;

  // The category must be chosen and must exist in the list of the backend.
  const categoryId = categories.find((category) => String(category.id) === String(draft.categoryId))?.id;
  if (categoryId === undefined) errors.categoryId = texts.categoryRequired;

  // The price is required, above zero and has at most two decimals.
  const price = parseDecimal(draft.price);
  if (price === null) errors.price = texts.priceInvalid;
  else if (price <= 0) errors.price = texts.priceTooLow;
  else if (price > limits.maxAmount) errors.price = texts.priceTooHigh;

  // The original price is optional; when it is filled it must be higher than the price.
  let originalPrice = null;
  if (draft.originalPrice.trim() !== '') {
    originalPrice = parseDecimal(draft.originalPrice);
    if (originalPrice === null) errors.originalPrice = texts.originalInvalid;
    else if (originalPrice > limits.maxAmount) errors.originalPrice = texts.originalTooHigh;
    else if (price !== null && originalPrice <= price) errors.originalPrice = texts.originalTooLow;
  }

  if (priceNote.length > limits.priceNote) errors.priceNote = texts.priceNoteLong;

  // The stock is a whole number from zero to the upper limit.
  const stock = parseWhole(draft.stock);
  if (stock === null || stock > limits.maxStock) errors.stock = texts.stockInvalid;

  if (description.length > limits.description) errors.description = texts.descriptionLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { name, sku, categoryId, price, originalPrice, priceNote, stock, description, active: Boolean(draft.active) } };
}
