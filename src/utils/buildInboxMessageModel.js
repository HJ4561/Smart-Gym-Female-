// Import the shared number converter, the text converter of codes and the texts of the inbox.
import { toNumber } from './buildDashboardModel';
import { humanizeCode } from './humanizeCode';
import { getGymDateText } from './formatSessionTime';
import { adminInboxText } from '../data/admin/inbox';

// Statuses that the backend knows; any other value is treated as a message that was read.
const STATUSES = ['new', 'read', 'archived'];

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Split the text of a message into its paragraphs: parts are separated by blank lines, trimmed, and empty parts are dropped.
export function splitMessageText(text) {
  if (typeof text !== 'string') return [];
  return text
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// Build one message of the inbox; a row without a readable id is skipped.
export function buildInboxMessage(raw) {
  if (typeof raw !== 'object' || raw === null) return null;
  const id = toNumber(raw.id, null);
  if (id === null) return null;
  return {
    id,
    name: toText(raw.name) || adminInboxText.model.unnamedVisitor,
    email: toText(raw.email),
    phone: toText(raw.phone),
    topicCode: toText(raw.topic),
    topic: humanizeCode(toText(raw.topic)),
    subtopic: humanizeCode(toText(raw.subtopic)),
    status: STATUSES.includes(raw.status) ? raw.status : 'read',
    createdAt: toText(raw.created_at),
    paragraphs: splitMessageText(raw.message),
  };
}

// Count the messages that arrived on the gym day of "now" (the moment is a parameter, so tests can fix it).
function countToday(messages, now) {
  const today = getGymDateText(now);
  return messages.filter((message) => {
    const moment = new Date(message.createdAt);
    return !Number.isNaN(moment.getTime()) && getGymDateText(moment) === today;
  }).length;
}

// Build the four figures of the statistic tiles: the counts per status from the backend (0 when a key is missing) and the messages of the gym day.
export function buildInboxSummary(counts, messages, now = new Date()) {
  const source = typeof counts === 'object' && counts !== null ? counts : {};
  return {
    unread: toNumber(source.new),
    read: toNumber(source.read),
    archived: toNumber(source.archived),
    today: countToday(Array.isArray(messages) ? messages : [], now),
  };
}
