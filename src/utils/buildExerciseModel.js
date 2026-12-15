// Convert a value into trimmed text; numbers become their text form and anything else becomes an empty string.
function toText(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

// Give a text a capital first letter and leave the rest untouched.
function capitalize(text) {
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : '';
}

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Read a weight in kilograms such as "60.00" as the short text "60"; anything that is not a positive number gives an empty text.
function readWeight(value) {
  const number = typeof value === 'string' || typeof value === 'number' ? Number(value) : Number.NaN;
  return Number.isFinite(number) && number > 0 ? String(Number(number.toFixed(2))) : '';
}

// Read one technique phase: a text, or an object with a title and a description; anything else is dropped.
function readPhase(entry) {
  if (typeof entry === 'string') {
    const detail = entry.trim();
    return detail ? { title: '', detail } : null;
  }
  if (!isPlainObject(entry)) return null;
  const title = toText(entry.title) || toText(entry.name) || toText(entry.label) || toText(entry.phase);
  const detail = toText(entry.description) || toText(entry.text) || toText(entry.detail) || toText(entry.instruction);
  return title || detail ? { title, detail } : null;
}

// Read the technique phases; the backend sends a list, and a list that arrives as JSON text is read as well.
function readPhases(value) {
  let list = value;
  if (typeof value === 'string') {
    try {
      list = JSON.parse(value);
    } catch {
      list = [];
    }
  }
  return (Array.isArray(list) ? list : []).map(readPhase).filter(Boolean);
}

// Read the part of a QR tag after its last dash, for example "SG-MCH-0B1022" gives "0B1022".
function readTagSuffix(tag) {
  const index = tag.lastIndexOf('-');
  return index === -1 ? '' : tag.slice(index + 1);
}

// Convert one exercise of the backend into the model used by the machine guide.
// Returns null unless the answer has an id and a name; the function never throws.
export function buildExercise(raw) {
  if (!isPlainObject(raw)) return null;
  // An exercise needs an identifier and a readable name.
  const hasId = raw.id !== undefined && raw.id !== null && raw.id !== '';
  const name = toText(raw.name);
  if (!hasId || !name) return null;

  // Category is kept in lower case for filtering and capitalised for display.
  const category = toText(raw.category).toLowerCase() || 'other';
  const categoryLabel = capitalize(category);
  const primary = capitalize(toText(raw.primary_muscle));
  // Secondary muscles are listed in capitalised form, one text per muscle.
  const secondary = (Array.isArray(raw.secondary_muscles) ? raw.secondary_muscles : [])
    .map((muscle) => capitalize(toText(muscle)))
    .filter(Boolean)
    .join(', ');
  const qrTag = toText(raw.qr_tag_id);
  // The code badge prefers the machine identifier and falls back to the end of the QR tag.
  const code = toText(raw.machine_id) || readTagSuffix(qrTag);
  // Only secure links are offered as a tutorial.
  const videoUrl = toText(raw.video_url);

  return {
    id: raw.id,
    name,
    category,
    categoryLabel,
    primary,
    secondary,
    summary: [categoryLabel, primary].filter(Boolean).join(' · '),
    code,
    qrTag,
    description: toText(raw.description),
    // Numbered steps of the movement, shown as a grid of phases.
    phases: readPhases(raw.technique_phases),
    // True for a movement that trains several joints and muscle groups together.
    isCompound: raw.is_compound === true,
    // Training targets of the machine; empty texts when the backend sends none.
    recommendedWeightKg: readWeight(raw.recommended_weight_kg),
    targetIntensity: toText(raw.target_intensity),
    cadence: toText(raw.cadence),
    setupInstructions: toText(raw.setup_instructions),
    // Rest between sets in seconds, or null when the backend sends no usable length.
    defaultRestSeconds: Number.isInteger(raw.default_rest_seconds) && raw.default_rest_seconds > 0 ? raw.default_rest_seconds : null,
    cues: (Array.isArray(raw.technique_cues) ? raw.technique_cues : []).map(toText).filter(Boolean),
    videoUrl: videoUrl.startsWith('https://') ? videoUrl : '',
    // The machine photo the gym uploaded (Admin → Machines & QR); empty shows the placeholder tile.
    image: /^https?:\/\//.test(toText(raw.image_url)) ? toText(raw.image_url) : '',
  };
}

// Convert the list of exercises of the backend; invalid items are dropped and the result is sorted by name.
export function buildExercises(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map(buildExercise)
    .filter(Boolean)
    .sort((first, second) => first.name.toLowerCase().localeCompare(second.name.toLowerCase()));
}

// Build the filter chips of the catalogue: "All" followed by one chip for every category that exists, sorted by label.
export function buildCategoryFilters(exercises) {
  const categories = new Map();
  (Array.isArray(exercises) ? exercises : []).forEach((exercise) => {
    if (exercise?.category && !categories.has(exercise.category)) {
      categories.set(exercise.category, exercise.categoryLabel || capitalize(exercise.category));
    }
  });
  const chips = [...categories].map(([id, label]) => ({ id, label })).sort((first, second) => first.label.localeCompare(second.label));
  return [{ id: 'all', label: 'All' }, ...chips];
}
