// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { humanizeCode } from './humanizeCode';
import { adminMachinesText } from '../data/admin/machines';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const MACHINE_FIELD_KEYS = {
  name: 'name',
  category: 'category',
  primaryMuscle: 'primary_muscle',
  equipmentType: 'equipment_type',
  restSeconds: 'default_rest_seconds',
  setupInstructions: 'setup_instructions',
  weightKg: 'recommended_weight_kg',
  machineCode: 'machine_id',
  description: 'description',
  techniqueCues: 'technique_cues',
  targetIntensity: 'target_intensity',
  cadence: 'cadence',
  videoUrl: 'video_url',
  imageUrl: 'image_url',
};

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build the plain machine of the screen from one backend machine; it never throws for missing or wrongly typed fields.
export function buildAdminMachine(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const category = toText(source.category);
  const primaryMuscle = toText(source.primary_muscle);
  return {
    id: source.id ?? null,
    name: toText(source.name),
    category,
    categoryLabel: toText(source.category_label) || humanizeCode(category),
    primaryMuscle,
    muscleLabel: toText(source.muscle_label) || humanizeCode(primaryMuscle),
    equipmentType: toText(source.equipment_type),
    machineCode: toText(source.machine_id),
    qrCode: toText(source.qr_tag_id),
    description: toText(source.description),
    // A machine is offline only when the backend says so.
    active: source.is_active !== false,
    restSeconds: toNumber(source.default_rest_seconds, null),
    setupInstructions: toText(source.setup_instructions),
    recommendedWeightKg: toNumber(source.recommended_weight_kg, null),
    techniqueCues: Array.isArray(source.technique_cues) ? source.technique_cues.map(toText).filter(Boolean) : [],
    videoUrl: toText(source.video_url),
    imageUrl: toText(source.image_url),
    targetIntensity: toText(source.target_intensity),
    cadence: toText(source.cadence),
    isCompound: source.is_compound === true,
    // Sets logged on the machine in the last 30 days and in total; null while the backend sends no figure.
    entriesLast30Days: toNumber(source.entries_30d, null),
    totalEntries: toNumber(source.total_workout_entries, null),
  };
}

// Build the figures of the statistic tiles from the answer of the statistics endpoint.
export function buildMachineStats(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return {
    total: toNumber(source.total),
    offline: toNumber(source.offline),
    withQr: toNumber(source.with_qr),
    withoutQr: toNumber(source.without_qr),
    topName: toText(source.top_machine),
    topCount: toNumber(source.top_machine_count),
  };
}

// Read a list of { value, label } options; items without a value are skipped and a missing label falls back to the readable value.
const readOptions = (list) =>
  (Array.isArray(list) ? list : [])
    .filter((item) => item && typeof item === 'object' && toText(item.value))
    .map((item) => ({ value: toText(item.value), label: toText(item.label) || humanizeCode(toText(item.value)) }));

// Build the categories and the muscles of the selects from the answer of the categories endpoint.
export function buildMachineCategories(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  return { categories: readOptions(source.categories), muscles: readOptions(source.muscles) };
}

// Lines of a technique cue text: one cue per line, trimmed, without empty lines.
const splitCues = (text) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

// Check that a text is a web address that starts with http:// or https://.
const isWebAddress = (text) => {
  try {
    const url = new URL(text);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

// Turn a machine into the text draft that fills the form fields; without a machine the draft is empty.
export function buildMachineDraft(machine) {
  if (!machine) {
    return {
      name: '',
      category: '',
      primaryMuscle: '',
      equipmentType: '',
      machineCode: '',
      restSeconds: '',
      weightKg: '',
      targetIntensity: '',
      cadence: '',
      videoUrl: '',
      imageUrl: '',
      description: '',
      setupInstructions: '',
      techniqueCues: '',
      isCompound: false,
      isActive: true,
    };
  }
  const text = (value) => (value === null || value === undefined ? '' : String(value));
  return {
    name: machine.name,
    category: machine.category,
    primaryMuscle: machine.primaryMuscle,
    equipmentType: machine.equipmentType,
    machineCode: machine.machineCode,
    restSeconds: text(machine.restSeconds),
    weightKg: text(machine.recommendedWeightKg),
    targetIntensity: machine.targetIntensity,
    cadence: machine.cadence,
    videoUrl: machine.videoUrl,
    imageUrl: machine.imageUrl,
    description: machine.description,
    setupInstructions: machine.setupInstructions,
    techniqueCues: machine.techniqueCues.join('\n'),
    isCompound: machine.isCompound,
    isActive: machine.active,
  };
}

// Check the draft of the machine form; "options" holds the categories and the muscles of the selects.
// The result is { error: { field: text } } or { values } with numbers as numbers and the technique cues as a list.
export function parseMachineDraft(draft, { categories = [], muscles = [] } = {}) {
  const { limits, errors: texts } = adminMachinesText.form;
  const errors = {};
  const name = draft.name.trim();
  const equipmentType = draft.equipmentType.trim();
  const machineCode = draft.machineCode.trim();
  const targetIntensity = draft.targetIntensity.trim();
  const cadence = draft.cadence.trim();
  const videoUrl = draft.videoUrl.trim();
  const imageUrl = draft.imageUrl.trim();
  const description = draft.description.trim();
  const setupInstructions = draft.setupInstructions.trim();
  const techniqueCues = splitCues(draft.techniqueCues);

  if (!name) errors.name = texts.nameRequired;
  else if (name.length > limits.name) errors.name = texts.nameLong;
  if (!categories.some((item) => item.value === draft.category)) errors.category = texts.categoryRequired;
  if (!muscles.some((item) => item.value === draft.primaryMuscle)) errors.primaryMuscle = texts.muscleRequired;
  if (equipmentType.length > limits.equipmentType) errors.equipmentType = texts.equipmentLong;
  if (machineCode.length > limits.machineCode) errors.machineCode = texts.machineCodeLong;
  if (targetIntensity.length > limits.targetIntensity) errors.targetIntensity = texts.intensityLong;
  if (cadence.length > limits.cadence) errors.cadence = texts.cadenceLong;
  if (description.length > limits.description) errors.description = texts.descriptionLong;
  if (setupInstructions.length > limits.setup) errors.setupInstructions = texts.setupLong;

  // The web addresses are optional; when they are filled they must be http or https addresses within the length limit.
  if (videoUrl && (videoUrl.length > limits.url || !isWebAddress(videoUrl))) errors.videoUrl = texts.urlInvalid;
  if (imageUrl && (imageUrl.length > limits.url || !isWebAddress(imageUrl))) errors.imageUrl = texts.urlInvalid;

  // The technique cues are one per line; the number of cues and the length of one cue are limited.
  if (techniqueCues.length > limits.cueCount) errors.techniqueCues = texts.cuesMany;
  else if (techniqueCues.some((cue) => cue.length > limits.cueLength)) errors.techniqueCues = texts.cueLong;

  // The rest time is optional; when it is filled it must be a whole number of seconds within the limits.
  let restSeconds = null;
  if (draft.restSeconds.trim() !== '') {
    restSeconds = parseWhole(draft.restSeconds);
    if (restSeconds === null || restSeconds > limits.maxRest) errors.restSeconds = texts.restInvalid;
  }

  // The recommended weight is optional; when it is filled it must be a number with at most two decimals within the limits.
  let weightKg = null;
  if (draft.weightKg.trim() !== '') {
    weightKg = parseDecimal(draft.weightKg);
    if (weightKg === null || weightKg > limits.maxWeight) errors.weightKg = texts.weightInvalid;
  }

  if (Object.keys(errors).length) return { error: errors };
  return {
    values: {
      name,
      category: draft.category,
      primaryMuscle: draft.primaryMuscle,
      equipmentType,
      machineCode,
      restSeconds,
      weightKg,
      targetIntensity,
      cadence,
      videoUrl,
      imageUrl,
      description,
      setupInstructions,
      techniqueCues,
      isCompound: Boolean(draft.isCompound),
      isActive: draft.isActive !== false,
    },
  };
}

// Build the backend body of a machine from validated values.
// Without an original machine the body of a new machine is built (empty optional values and default switches are left out);
// with one, only the fields that changed are included, and an emptied number sends nothing.
export function buildMachineBody(values, original) {
  if (!original) {
    const body = { name: values.name, category: values.category, primary_muscle: values.primaryMuscle };
    if (values.equipmentType) body.equipment_type = values.equipmentType;
    if (values.machineCode) body.machine_id = values.machineCode;
    if (values.restSeconds !== null) body.default_rest_seconds = values.restSeconds;
    if (values.weightKg !== null) body.recommended_weight_kg = values.weightKg;
    if (values.targetIntensity) body.target_intensity = values.targetIntensity;
    if (values.cadence) body.cadence = values.cadence;
    if (values.videoUrl) body.video_url = values.videoUrl;
    if (values.imageUrl) body.image_url = values.imageUrl;
    if (values.description) body.description = values.description;
    if (values.setupInstructions) body.setup_instructions = values.setupInstructions;
    if (values.techniqueCues.length) body.technique_cues = values.techniqueCues;
    if (values.isCompound) body.is_compound = true;
    if (!values.isActive) body.is_active = false;
    return body;
  }
  const changes = {};
  if (values.name !== original.name) changes.name = values.name;
  if (values.category !== original.category) changes.category = values.category;
  if (values.primaryMuscle !== original.primaryMuscle) changes.primary_muscle = values.primaryMuscle;
  if (values.equipmentType !== original.equipmentType) changes.equipment_type = values.equipmentType;
  if (values.machineCode !== original.machineCode) changes.machine_id = values.machineCode;
  if (values.restSeconds !== null && values.restSeconds !== original.restSeconds) changes.default_rest_seconds = values.restSeconds;
  if (values.weightKg !== null && values.weightKg !== original.recommendedWeightKg) changes.recommended_weight_kg = values.weightKg;
  if (values.targetIntensity !== original.targetIntensity) changes.target_intensity = values.targetIntensity;
  if (values.cadence !== original.cadence) changes.cadence = values.cadence;
  if (values.videoUrl !== original.videoUrl) changes.video_url = values.videoUrl;
  if (values.imageUrl !== original.imageUrl) changes.image_url = values.imageUrl;
  if (values.description !== original.description) changes.description = values.description;
  if (values.setupInstructions !== original.setupInstructions) changes.setup_instructions = values.setupInstructions;
  if (values.techniqueCues.join('\n') !== original.techniqueCues.join('\n')) changes.technique_cues = values.techniqueCues;
  if (values.isCompound !== original.isCompound) changes.is_compound = values.isCompound;
  if (values.isActive !== original.active) changes.is_active = values.isActive;
  return changes;
}
