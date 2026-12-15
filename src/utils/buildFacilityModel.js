// Convert a value into a finite number; anything that is not a finite number becomes null.
function readFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

// Convert a value into a whole number that is never below zero; invalid values become zero.
function toWholeCount(value) {
  const number = readFiniteNumber(value);
  return number === null ? 0 : Math.max(0, Math.round(number));
}

// Convert a value into trimmed text; anything that is not a non empty text becomes an empty string.
function toText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Turn the answer of the occupancy endpoint into the object the member shell and the dashboard understand.
// The function never throws: missing, null or wrongly typed fields fall back to safe defaults.
export function buildFacilityModel(raw) {
  // Read the load in percent and keep it inside the range of a meter.
  const percent = readFiniteNumber(raw?.percent);
  const occupancyPercent = percent === null ? 0 : Math.min(100, Math.max(0, Math.round(percent)));

  return {
    // The function only runs for a successful answer, so the facility counts as online.
    status: 'online',
    // Load of the floor in percent.
    occupancyPercent,
    // The capacity meter of the sidebar shows the same load.
    capacityPercent: occupancyPercent,
    // Word that describes the load, for example "Quiet".
    occupancyZone: toText(raw?.label),
    // Busiest hours of the day; empty when the backend does not know them.
    peakHours: toText(raw?.peak_window),
    // Number of members on the floor right now.
    current: toWholeCount(raw?.current),
    // Total capacity of the floor.
    capacity: toWholeCount(raw?.capacity),
  };
}
