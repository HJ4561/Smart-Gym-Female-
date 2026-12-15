// Import the shared number reader and the texts that describe the kinds.
import { notificationsText } from "../data/member/notifications";
import { resolveNotificationPath } from "./resolveNotificationPath";

// Read the lookup of the categories and the looks of the kinds.
const { categoryKinds, kinds } = notificationsText;
// Milliseconds in one minute.
const MINUTE_MS = 60000;
// Priorities that count as high.
const HIGH_PRIORITIES = ["high", "urgent"];

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Convert an identifier into a usable value; texts and finite numbers are accepted, anything else gives null.
function toId(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return toText(value) === "" ? null : toText(value);
}

// Turn a category such as "class_booking" into readable text: underscores become spaces and the first letter is a capital; an empty value reads "General".
export function readableCategory(category) {
  const text = toText(category).replace(/_/g, " ");
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "General";
}

// Find the look of a category: the kind of the lookup, or the system look for any other category, including an empty one.
export function getNotificationKind(category) {
  return categoryKinds[toText(category).toLowerCase()] ?? "system";
}

// Build one notification; the result is null when the answer has no identifier.
// The resolver turns the action path into a page of the area that shows the notification; the member portal is the default.
export function buildNotification(
  raw,
  now = new Date(),
  resolvePath = resolveNotificationPath,
) {
  if (!isPlainObject(raw)) return null;
  const id = toId(raw.id);
  if (id === null) return null;
  const category = toText(raw.category);
  const kind = getNotificationKind(category);
  const priority = toText(raw.priority);
  const createdAt = toText(raw.created_at);
  // The age counts from the creation moment; an unreadable date counts as new and the age is never negative.
  const created = Date.parse(createdAt);
  const minutesAgo = Number.isNaN(created)
    ? 0
    : Math.max(0, Math.floor((now.getTime() - created) / MINUTE_MS));
  return {
    id,
    category,
    kind,
    // A category that is in the lookup uses the badge of its kind, any other category shows its own readable name.
    badge: Object.hasOwn(categoryKinds, category.toLowerCase())
      ? kinds[kind].badge
      : readableCategory(category),
    priority,
    isHigh: HIGH_PRIORITIES.includes(priority.toLowerCase()),
    unread: raw.is_read === false,
    title: toText(raw.title),
    message: toText(raw.message),
    actionLabel: toText(raw.action_label),
    // The page of the portal that the action opens, or null when there is none.
    actionPath: resolvePath(raw.action_path),
    createdAt,
    minutesAgo,
  };
}

// Build the notification list: unreadable entries are dropped and the newest notification comes first.
export function buildNotifications(
  list,
  now = new Date(),
  resolvePath = resolveNotificationPath,
) {
  if (!Array.isArray(list)) return [];
  // Read the time of a notification as a number so the comparison never depends on text order.
  const timeOf = (item) => {
    const time = Date.parse(item.createdAt);
    return Number.isNaN(time) ? 0 : time;
  };
  return list
    .map((raw) => buildNotification(raw, now, resolvePath))
    .filter(Boolean)
    .sort((first, second) => timeOf(second) - timeOf(first));
}

// Build the five notification preferences; a missing value counts as off.
export function buildPreferences(raw) {
  const source = isPlainObject(raw) ? raw : {};
  return {
    push: source.push_enabled === true,
    email: source.email_enabled === true,
    whatsapp: source.whatsapp_enabled === true,
    sms: source.sms_enabled === true,
    marketing: source.marketing_enabled === true,
  };
}
