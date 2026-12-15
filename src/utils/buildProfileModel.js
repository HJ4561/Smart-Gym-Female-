// Import the shared number converter and the scan helpers.
import { toNumber } from "./buildDashboardModel";
import {
  buildScanChanges,
  buildScanInsight,
  buildScans,
} from "./buildScanHistory";
import { buildMembershipLeft } from "./buildMembershipLeft";

// Label of a personal record whose exercise has no readable name.
const FALLBACK_EXERCISE_NAME = "Exercise";

// Tell whether a value is a plain object.
const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === "string" ? value.trim() : "");

// Build a YYYY-MM-DD text from the local calendar parts of a date.
function toLocalIsoDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Read a date-time text and return its local calendar date, or an empty string when it cannot be read.
function localDateOf(value) {
  if (typeof value !== "string" || value.trim() === "") return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : toLocalIsoDate(date);
}

// Read a plain calendar date such as "2026-10-01"; anything else gives an empty string.
function readCalendarDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(toText(value));
  if (!match) return "";
  const date = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    12,
  );
  const isReal =
    date.getMonth() === Number(match[2]) - 1 &&
    date.getDate() === Number(match[3]);
  return isReal ? match[0] : "";
}

// Choose the "member since" date: the start of the membership, otherwise the day the account was created.
function buildMemberSince(user, membership) {
  return (
    readCalendarDate(membership?.start_date) || localDateOf(user?.created_at)
  );
}

// Convert the personal records of the backend into the rows of the records card, newest first.
function buildRecords(prs) {
  if (!Array.isArray(prs)) return [];
  return prs
    .filter(isPlainObject)
    .map((record, index) => {
      const achievedTime = new Date(
        typeof record.achieved_at === "string" ? record.achieved_at : "",
      ).getTime();
      return {
        sortTime: Number.isNaN(achievedTime) ? -Infinity : achievedTime,
        row: {
          id: record.id ?? `record-${index}`,
          exercise: toText(record.exercise_name) || FALLBACK_EXERCISE_NAME,
          weightKg: toNumber(record.best_weight_kg),
          reps: toNumber(record.best_reps),
          estimatedOneRepMaxKg: toNumber(record.best_estimated_1rm),
          achievedOn: localDateOf(record.achieved_at),
        },
      };
    })
    .sort((a, b) =>
      a.sortTime === b.sortTime ? 0 : b.sortTime > a.sortTime ? 1 : -1,
    )
    .map(({ row }) => row);
}

// Build the pass details that come from the membership; null when the member has no membership.
function buildPass(membership) {
  if (!isPlainObject(membership)) return null;
  return {
    passId: toText(membership.pass_id),
    expiryDate: toText(membership.expiry_date),
    nfc: Boolean(membership.nfc_token),
  };
}

// Combine the answers of the profile requests into the model the profile page shows; every input may be missing or malformed.
export function buildProfileModel({
  user,
  membership,
  stats,
  prs,
  scans,
} = {}) {
  const safeMembership = isPlainObject(membership) ? membership : null;
  const safeStats = isPlainObject(stats) ? stats : {};
  const builtScans = buildScans(scans);

  return {
    memberSince: buildMemberSince(
      isPlainObject(user) ? user : null,
      safeMembership,
    ),
    planLabel: toText(safeMembership?.plan?.display_name),
    workouts: toNumber(safeStats.total_workouts),
    personalRecords: toNumber(safeStats.total_prs),
    totalTonnageKg: toNumber(safeStats.total_tonnage_all_time),
    scans: builtScans,
    latestScan: builtScans.at(-1) ?? null,
    changes: buildScanChanges(builtScans),
    insight: buildScanInsight(builtScans),
    records: buildRecords(prs),
    pass: buildPass(safeMembership),
    // Time left of the membership and the number of visits; both are empty without a membership.
    membershipLeft: buildMembershipLeft(safeMembership),
    visits: safeMembership ? toNumber(safeMembership.total_check_ins) : null,
  };
}
