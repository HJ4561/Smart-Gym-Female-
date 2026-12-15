// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; texts and finite numbers are accepted, anything else becomes an empty string.
function toText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return typeof value === 'string' ? value.trim() : '';
}

// Read an identifier that must be a whole number; a number or a text made of digits is accepted, anything else gives null.
function toWholeId(value) {
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 ? value : null;
  return typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
}

// Build one company the member saved for tax invoices; the result is null when the answer has no whole number identifier.
// A company that was switched off is kept and marked as inactive, so the list can still show it.
export function buildCompany(raw) {
  if (!isPlainObject(raw)) return null;
  const id = toWholeId(raw.id);
  if (id === null) return null;
  return {
    id,
    name: toText(raw.name),
    vatNumber: toText(raw.vat_number),
    crn: toText(raw.crn),
    street: toText(raw.street),
    buildingNumber: toText(raw.building_number),
    additionalNumber: toText(raw.additional_number),
    district: toText(raw.district),
    city: toText(raw.city),
    postalCode: toText(raw.postal_code),
    active: raw.is_active !== false,
  };
}

// Build the answer of the companies endpoint: whether company invoices are switched on and the readable companies.
// Company invoices count as switched on only when the backend says so with the value true.
export function buildCompanies(raw) {
  const source = isPlainObject(raw) ? raw : {};
  return {
    enabled: source.b2b === true,
    companies: Array.isArray(source.companies) ? source.companies.map(buildCompany).filter(Boolean) : [],
  };
}

// Describe a company in one line, "Name · VAT 3xxxxxxxxxxxxx3 · City"; parts that are missing are left out.
export function describeCompany(company) {
  const source = isPlainObject(company) ? company : {};
  const vat = toText(source.vatNumber);
  return [toText(source.name), vat ? `VAT ${vat}` : '', toText(source.city)].filter(Boolean).join(' · ');
}
