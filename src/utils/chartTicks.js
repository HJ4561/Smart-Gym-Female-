// Create evenly spaced axis ticks between a minimum and a maximum value; small ranges keep one decimal.
export function buildTicks(min, max, count) {
  // Distance between two neighbouring ticks.
  const step = (max - min) / (count - 1);
  // Ranges below ten units need a decimal to stay readable.
  const decimals = max - min < 10 ? 1 : 0;
  return Array.from({ length: count }, (_, index) => Number((min + step * index).toFixed(decimals)));
}

// Round a value range outward to whole numbers whose span splits into three equal whole steps, so four axis ticks are always integers.
export function niceDomain(min, max) {
  // Round the range outward to whole numbers with a little breathing space.
  const low = Math.floor(min - 0.3);
  const high = Math.ceil(max + 0.3);
  // Stretch the upper end until three equal whole steps fit.
  const step = Math.max(1, Math.ceil((high - low) / 3));
  return [low, low + step * 3];
}

// Pick a clean upper limit and four evenly spaced integer ticks (starting at zero) for a chart whose largest value is "max".
export function niceCeiling(max) {
  // Candidate step sizes that give readable axis labels.
  const steps = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
  // Use the smallest step whose three intervals still cover the largest value.
  const step = steps.find((candidate) => candidate * 3 >= max) ?? Math.ceil(max / 3);
  return { top: step * 3, ticks: [0, step, step * 2, step * 3] };
}

// Pick a clean upper limit and four evenly spaced ticks (starting at zero) for a chart of money, whose largest value is "max".
// Steps are built from the numbers 1, 2, 2.5, 4, 5 and 8 times a power of ten, so the labels stay easy to read (for example 0, 8000, 16000, 24000).
export function niceMoneyCeiling(max) {
  // Candidate step sizes in ascending order.
  const mantissas = [1, 2, 2.5, 4, 5, 8];
  // Power of ten that is at most the size of one third of the largest value.
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(max, 1) / 3));
  // Use the smallest step whose three intervals still cover the largest value; fall back to the next power of ten.
  const step = [...mantissas.map((mantissa) => mantissa * magnitude), 10 * magnitude].find((candidate) => candidate * 3 >= max) ?? 10 * magnitude;
  return { top: step * 3, ticks: [0, step, step * 2, step * 3] };
}
