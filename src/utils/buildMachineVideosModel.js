// Import the shared number reader and the address builder of the pay link.
import { toNumber } from './buildDashboardModel';
import { buildCheckoutPath } from '../constants/routes';

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; texts and finite numbers are accepted, anything else becomes an empty string.
function toText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return typeof value === 'string' ? value.trim() : '';
}

// Turn a code such as "plan_included" into readable text: underscores become spaces and the first letter is a capital.
function toReadable(value) {
  const text = toText(value).replace(/_/g, ' ');
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : '';
}

// Keep a video address only when it is a secure web address; anything else becomes an empty text.
function toSecureUrl(value) {
  const text = toText(value);
  return text.startsWith('https://') ? text : '';
}

// Read a list of texts; entries that are not texts are dropped, and a single text becomes a list of one.
function toTextList(value) {
  if (typeof value === 'string') return toText(value) ? [toText(value)] : [];
  return Array.isArray(value) ? value.map(toText).filter(Boolean) : [];
}

// Read an identifier that must be a whole number; anything else gives null.
function toWholeId(value) {
  if (typeof value === 'number') return Number.isInteger(value) && value >= 0 ? value : null;
  return typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value.trim()) : null;
}

// Build one video of a machine; the result is null without a whole number identifier.
// A video can be watched when it is not locked and has a secure link; it can be bought when it is locked and has a price above zero.
function buildVideo(raw, exerciseId) {
  if (!isPlainObject(raw)) return null;
  const id = toWholeId(raw.id);
  if (id === null) return null;
  const tier = toText(raw.tier);
  const locked = raw.locked === true;
  const price = Math.max(0, toNumber(raw.price));
  const url = toSecureUrl(raw.video_url);
  const access = toText(raw.access);
  const canBuy = locked && price > 0;
  return {
    id,
    tier,
    tierLabel: toText(raw.tier_label) || toReadable(tier),
    title: toText(raw.title),
    description: toText(raw.description),
    minutes: Math.max(0, toNumber(raw.duration_minutes)),
    price,
    coach: toText(raw.coach),
    locked,
    access,
    accessLabel: toReadable(access),
    url,
    thumbnailUrl: toSecureUrl(raw.thumbnail_url),
    includedIn: toTextList(raw.included_in),
    canWatch: !locked && url !== '',
    canBuy,
    payPath: canBuy ? buildCheckoutPath({ purpose: 'video', id, machine: exerciseId }) : '',
  };
}

// Build the answer of the machine videos endpoint: the plan of the member, what the plan includes and the readable videos.
// The machine identifier builds the pay link of a video; when it is not passed in, the identifier inside the answer is used. The function never throws.
export function buildMachineVideos(raw, exerciseId) {
  const source = isPlainObject(raw) ? raw : {};
  const machine = exerciseId ?? toWholeId(source.exercise_id) ?? undefined;
  return {
    plan: toText(source.plan),
    planLevel: toText(source.plan_level),
    planIncludes: toTextList(source.plan_includes),
    videos: Array.isArray(source.videos) ? source.videos.map((video) => buildVideo(video, machine)).filter(Boolean) : [],
  };
}
