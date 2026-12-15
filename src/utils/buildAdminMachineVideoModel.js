// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { parseDecimal, parseWhole } from './parseFormNumber';
import { humanizeCode } from './humanizeCode';
import { toPriceText } from './buildAdminClassModel';
import { adminMachinesText } from '../data/admin/machines';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const VIDEO_FIELD_KEYS = {
  title: 'title',
  tier: 'tier',
  url: 'video_url',
  minutes: 'duration_minutes',
  price: 'price',
};

// The three levels of a video with their labels, in the order they are offered.
export const VIDEO_TIERS = adminMachinesText.videos.tiers;

// Pattern of a link that is accepted: https, then at least one character that is not a space.
const HTTPS_PATTERN = /^https:\/\/\S+$/i;

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Build the plain video of the screen from one backend video; a video without a whole-number id gives null.
export function buildAdminMachineVideo(raw) {
  const source = isObject(raw) ? raw : {};
  const id = toNumber(source.id, null);
  if (!Number.isInteger(id)) return null;
  const tier = toText(source.tier);
  const known = VIDEO_TIERS.find((item) => item.value === tier);
  return {
    id,
    tier,
    tierLabel: toText(source.tier_label) || known?.label || humanizeCode(tier),
    title: toText(source.title),
    description: toText(source.description),
    url: toText(source.video_url),
    minutes: toNumber(source.duration_minutes, null),
    price: toNumber(source.price),
    // A video is visible to members unless the backend says it is inactive.
    active: source.is_active !== false,
    coachId: source.coach_id ?? null,
    coachName: toText(source.coach),
    purchases: toNumber(source.purchases),
    revenue: toNumber(source.revenue),
  };
}

// Build the list of videos from the answer of the backend: a plain list or an object that holds the list in "results".
// Rows without a whole-number id are dropped.
export function buildAdminMachineVideos(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return list.map(buildAdminMachineVideo).filter(Boolean);
}

// Turn a video into the text draft that fills the form fields; without a video the draft is empty and starts on the free level.
export function buildVideoDraft(video) {
  const { freeTier } = adminMachinesText.videos;
  if (!video) return { title: '', tier: freeTier, url: '', minutes: '', price: '' };
  return {
    title: video.title,
    tier: video.tier || freeTier,
    url: video.url,
    minutes: video.minutes === null ? '' : String(video.minutes),
    price: video.price ? toPriceText(video.price) : '',
  };
}

// Check the draft of the video form; the result is { error: { field: text } } or { values } with numbers as numbers.
// The free level fixes the price to zero; every other level needs a price above zero.
export function parseVideoDraft(draft) {
  const { limits, errors: texts, freeTier } = adminMachinesText.videos;
  const errors = {};
  const title = String(draft?.title ?? '').trim();
  const url = String(draft?.url ?? '').trim();
  const tier = String(draft?.tier ?? '').trim() || freeTier;
  const minutesText = String(draft?.minutes ?? '').trim();

  if (!title) errors.title = texts.titleRequired;
  else if (title.length > limits.title) errors.title = texts.titleLong;

  if (!HTTPS_PATTERN.test(url)) errors.url = texts.urlInvalid;
  else if (url.length > limits.url) errors.url = texts.urlLong;

  // The length is optional; when it is typed it is a whole number of minutes above zero.
  let minutes = null;
  if (minutesText !== '') {
    minutes = parseWhole(minutesText);
    if (minutes === null || minutes < 1) errors.minutes = texts.minutesInvalid;
  }

  let price = 0;
  if (tier !== freeTier) {
    const parsed = parseDecimal(draft?.price);
    if (parsed === null || parsed <= 0 || parsed > limits.priceMax) errors.price = texts.priceInvalid;
    else price = parsed;
  }

  if (Object.keys(errors).length) return { error: errors };
  return { values: { title, tier, url, minutes, price } };
}

// Build the backend body of a new video from validated values; the length is left out when it is empty.
export function buildVideoBody(values) {
  const body = { tier: values.tier, title: values.title, video_url: values.url, price: toPriceText(values.price ?? 0) };
  if (values.minutes !== null && values.minutes !== undefined) body.duration_minutes = values.minutes;
  return body;
}

// Build the body of an edit: only the fields whose value differs from the original video.
export function buildVideoChanges(original, values) {
  const changes = {};
  if (values.title !== original.title) changes.title = values.title;
  if (values.tier !== original.tier) changes.tier = values.tier;
  if (values.url !== original.url) changes.video_url = values.url;
  if ((values.minutes ?? null) !== (original.minutes ?? null)) changes.duration_minutes = values.minutes ?? null;
  if ((values.price ?? 0) !== (original.price ?? 0)) changes.price = toPriceText(values.price ?? 0);
  return changes;
}
