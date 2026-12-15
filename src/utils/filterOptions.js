// Turn a list of filter chips ({ id, label }) into dropdown options; when counts are given, each label ends with its number.
export function chipOptions(chips, counts) {
  // Every chip becomes one option whose value is the id of the chip.
  return chips.map(({ id, label }) => ({ value: id, label: counts ? `${label} (${counts[id] ?? 0})` : label }));
}
