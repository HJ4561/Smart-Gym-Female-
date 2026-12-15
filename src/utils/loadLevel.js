// Occupancy share above which a zone is critical.
const CRITICAL_ABOVE = 85;
// Occupancy share from which a zone is elevated.
const ELEVATED_FROM = 60;

// Classify the occupancy of a zone as "critical", "elevated" or "nominal".
export function getLoadLevel(percent) {
  if (percent > CRITICAL_ABOVE) return 'critical';
  if (percent >= ELEVATED_FROM) return 'elevated';
  return 'nominal';
}
