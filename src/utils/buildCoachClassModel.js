// Import the roster builder, the class builder of the coach and the photo check.
import { buildRosterModel } from './buildAdminClassModel';
import { buildCoachClass } from './buildCoachDashboardModel';
import { validateImageFile } from './buildImageForm';

// Scopes of the class list; the id is the value the backend reads from the "scope" parameter.
export const COACH_CLASS_SCOPES = [{ id: 'upcoming' }, { id: 'past' }];

// Kinds of a post: a message reaches the class at once, a video waits for the approval of the gym.
export const COACH_CLASS_POST_KINDS = ['message', 'video'];

// Names of the backend fields behind the fields of the post form, so a refusal of the backend lands under the right field.
export const COACH_CLASS_POST_FIELD_KEYS = { title: 'title', body: 'body', videoUrl: 'video_url', forDate: 'for_date', kind: 'kind' };

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const toText = (value) => (typeof value === 'string' ? value.trim() : '');
// Calendar day at the start of a text such as "2026-11-30" or "2026-11-30T10:00:00Z"; anything else gives an empty text.
const toDay = (value) => (typeof value === 'string' ? (/^\d{4}-\d{2}-\d{2}/.exec(value)?.[0] ?? '') : '');

// Build one post of a class from a backend entry; an entry without an id gives null.
export function buildCoachClassPost(raw) {
  if (!isObject(raw) || raw.id === undefined || raw.id === null) return null;
  const kind = raw.kind === 'video' ? 'video' : 'message';
  return {
    id: raw.id,
    kind,
    forDate: toDay(raw.for_date),
    title: toText(raw.title),
    body: typeof raw.body === 'string' ? raw.body.trim() : '',
    videoUrl: toText(raw.video_url),
    thumbnailUrl: toText(raw.thumbnail_url),
    // A message is always live; a video carries the status of its approval.
    approvalStatus: kind === 'video' ? toText(raw.approval_status) || 'pending' : 'approved',
    createdAt: toText(raw.created_at),
    author: toText(raw.author),
  };
}

// Build a list of posts and drop the entries that cannot be read.
const buildPosts = (list) => (Array.isArray(list) ? list : []).map(buildCoachClassPost).filter(Boolean);

// Build one date of a class: the day, the number of drop-ins and the posts sent for that day; an entry without a readable day gives null.
export function buildCoachClassDate(raw) {
  if (!isObject(raw)) return null;
  const date = toDay(raw.date);
  if (!date) return null;
  const dropIns = Number(raw.drop_ins);
  return { date, dropIns: Number.isFinite(dropIns) && dropIns > 0 ? dropIns : 0, posts: buildPosts(raw.posts) };
}

// Build one class of the coach: the roster model with the end time, the dates in reading order for the scope and the posts that are not tied to a date.
// Upcoming dates run from the nearest to the furthest; past dates run from the latest to the oldest.
export function buildCoachClassEntry(raw, scope = 'upcoming') {
  const model = buildRosterModel(raw);
  if (!model.item) return null;
  const source = isObject(raw) ? raw : {};
  const dates = (Array.isArray(source.dates) ? source.dates : []).map(buildCoachClassDate).filter(Boolean);
  dates.sort((a, b) => (scope === 'past' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  return {
    ...model,
    item: { ...model.item, endTime: buildCoachClass(raw).endTime },
    dates,
    posts: buildPosts(source.posts).filter((post) => post.forDate === ''),
  };
}

// Format a calendar day and a clock time as "Mon 30 Nov · 18:00"; the day is read as a plain calendar day so the time zone of the browser never moves it.
const dayFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
export function formatClassDay(date, time = '') {
  const parsed = new Date(`${toDay(date)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return '';
  const parts = Object.fromEntries(dayFormatter.formatToParts(parsed).map((part) => [part.type, part.value]));
  const day = `${parts.weekday} ${parts.day} ${parts.month}`;
  return time ? `${day} · ${time}` : day;
}

// Empty draft of the post form for a kind.
export const buildCoachClassPostDraft = (kind = 'message') => ({ kind, title: '', body: '', videoUrl: '', image: null });

// Check a draft of the post form; the result carries either the messages of the broken fields or the values to send.
// A message needs a title and a text; a video needs a title and a web address, and may carry a note and a thumbnail.
export function parseCoachClassPostDraft(draft, messages) {
  const errors = {};
  const title = draft.title.trim();
  const body = draft.body.trim();
  const videoUrl = draft.videoUrl.trim();
  if (!title) errors.title = messages.titleRequired;
  if (draft.kind === 'message' && !body) errors.body = messages.bodyRequired;
  if (draft.kind === 'video') {
    if (!videoUrl) errors.videoUrl = messages.videoUrlRequired;
    else if (!/^https?:\/\/\S+$/i.test(videoUrl)) errors.videoUrl = messages.videoUrlInvalid;
    const imageError = validateImageFile(draft.image);
    if (imageError) errors.image = imageError;
  }
  if (Object.keys(errors).length > 0) return { error: errors };
  return { values: { kind: draft.kind, title, body, videoUrl: draft.kind === 'video' ? videoUrl : '', image: draft.kind === 'video' ? draft.image : null } };
}

// Build the body of the post request: JSON when no thumbnail is attached, multipart when one is.
// The date is sent only for a post that belongs to one date; empty optional fields are left out.
export function buildCoachClassPostBody(values, forDate = '') {
  const fields = { kind: values.kind, title: values.title };
  if (values.body) fields.body = values.body;
  if (values.videoUrl) fields.video_url = values.videoUrl;
  if (forDate) fields.for_date = forDate;
  if (!values.image) return { json: fields };
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => form.append(key, value));
  form.append('image', values.image);
  return { form };
}
