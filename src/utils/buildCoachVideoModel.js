// Import the number reader and the admin video helpers that the coach model wraps.
import { toNumber } from './buildDashboardModel';
import { buildAdminMachineVideo, buildVideoBody, buildVideoChanges, buildVideoDraft, parseVideoDraft } from './buildAdminMachineVideoModel';
import { coachVideosText } from '../data/coach/videos';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const COACH_VIDEO_FIELD_KEYS = {
  machine: 'exercise_id',
  tier: 'tier',
  title: 'title',
  url: 'video_url',
  minutes: 'duration_minutes',
  price: 'price',
  description: 'description',
};

// Tell whether a value is a plain object (not null and not a list).
const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Approval states of a video that the backend reports.
const APPROVAL_STATES = ['approved', 'pending', 'rejected'];

// Build the plain video of the screen from one backend video; a video without a whole-number id gives null.
// The admin builder reads the shared fields; the machine, the thumbnail, the approval state and the waiting change are added here.
// The thumbnail is the uploaded still, else the still of the video site; only secure addresses are used. "pendingFields" lists the fields of a change that waits for the gym.
export function buildCoachVideo(raw) {
  const video = buildAdminMachineVideo(raw);
  if (!video) return null;
  const source = isObject(raw) ? raw : {};
  const thumbnail = toText(source.thumbnail_url);
  const approval = toText(source.approval_status);
  return {
    ...video,
    exerciseId: source.exercise_id ?? null,
    machineCode: toText(source.machine_id),
    exercise: toText(source.exercise),
    thumbnailUrl: /^https:\/\//i.test(thumbnail) ? thumbnail : '',
    hasOwnThumbnail: toText(source.own_thumbnail) !== '',
    approvalStatus: APPROVAL_STATES.includes(approval) ? approval : 'approved',
    pendingFields: isObject(source.pending_change) ? Object.keys(source.pending_change) : [],
  };
}

// Build the list of videos from the answer of the backend; rows without a whole-number id are dropped.
export function buildCoachVideos(raw) {
  const list = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
  return list.map(buildCoachVideo).filter(Boolean);
}

// Build one machine of the picker; the id is the exercise a video is added to, and a machine without a whole-number id gives null.
export function buildCoachMachine(raw) {
  const source = isObject(raw) ? raw : {};
  const id = toNumber(source.id, null);
  if (!Number.isInteger(id)) return null;
  return { id, name: toText(source.name), code: toText(source.machine_id), videoCount: toNumber(source.video_count), muscle: toText(source.primary_muscle) };
}

// Tell whether a video belongs to a tab of levels; the tab that has no level shows every video.
export function matchesVideoTab(video, tabId) {
  const tab = coachVideosText.tabs.items.find((item) => item.id === tabId);
  return Boolean(tab) && (tab.tier === '' || video.tier === tab.tier);
}

// Build the figures of the four tiles: the number of videos, the free ones, the purchases and the sales.
export function buildCoachVideoStats(videos) {
  const list = Array.isArray(videos) ? videos : [];
  return {
    total: list.length,
    free: list.filter((video) => video.tier === 'basic').length,
    purchases: list.reduce((sum, video) => sum + video.purchases, 0),
    sales: list.reduce((sum, video) => sum + video.revenue, 0),
  };
}

// Turn a video into the text draft that fills the form fields; the admin draft gets the description.
export function buildCoachVideoDraft(video) {
  return { ...buildVideoDraft(video), description: video?.description ?? '' };
}

// Check the draft of the video form; the admin checks run first and the description is added.
// A new video needs a chosen machine: pass requireMachine and the machine (or null).
// The result is { error: { field: text } } or { values } with the exercise of the machine and the description.
export function parseCoachVideoDraft(draft, machine = null, { requireMachine = false } = {}) {
  const { errors: texts, limits } = coachVideosText.form;
  const base = parseVideoDraft(draft);
  const errors = { ...(base.error ?? {}) };
  const description = String(draft?.description ?? '').trim();
  if (requireMachine && !machine) errors.machine = texts.machineRequired;
  if (description.length > limits.description) errors.description = texts.descriptionLong;
  if (Object.keys(errors).length) return { error: errors };
  return { values: { ...base.values, description, exerciseId: machine?.id ?? null } };
}

// Build the backend body of a new video: the admin body plus the exercise and the description (only when entered).
export function buildCoachVideoCreateBody(values) {
  const body = { exercise_id: values.exerciseId, ...buildVideoBody(values) };
  if (values.description) body.description = values.description;
  return body;
}

// Build the body of an edit: the admin changes plus the description when it changed; the machine is never sent.
export function buildCoachVideoChanges(original, values) {
  const changes = buildVideoChanges(original, values);
  if ((values.description ?? '') !== (original.description ?? '')) changes.description = values.description ?? '';
  return changes;
}
