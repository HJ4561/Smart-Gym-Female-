// Import the HTTP helpers.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from "./httpClient";
// Import the builders of the notification answers and the shared number reader.
import {
  buildNotifications,
  buildPreferences,
} from "../utils/buildNotificationModel";
import { toNumber } from "../utils/buildDashboardModel";
import { resolveNotificationPath } from "../utils/resolveNotificationPath";
import { resolveAdminPath } from "../utils/resolveAdminPath";
import { resolveCoachPath } from "../utils/resolveCoachPath";
import { resolveDeskPath } from "../utils/resolveDeskPath";
import { resolveShopPath } from "../utils/resolveShopPath";
import { resolveNutritionPath } from "../utils/resolveNutritionPath";
import { t as tr } from '../i18n/translate';

// Build the query of the notification list; the backend narrows the notifications by the search text (title and message), the category, the unread state and the first and last day (YYYY-MM-DD, both included).
// An empty filter is not sent.
function buildFeedQuery({ q, category, unread, from, to } = {}) {
  return {
    q: q?.trim() || undefined,
    category: category || undefined,
    unread: unread ? "true" : undefined,
    from: from || undefined,
    to: to || undefined,
  };
}

// Load the latest notifications together with the unread count of the signed-in account.
// The resolver decides which pages a notification may open, so the member portal and the admin area share this loader.
// The list is required; when only the count request fails, the unread notifications of the list are counted instead.
// The options carry the abort signal and the optional filters of the list; a filtered list does not ask for the count, because the bell keeps its own count.
export async function loadNotificationFeed(resolvePath, options = {}) {
  const { signal } = options;
  const query = buildFeedQuery(options);
  const filtered = Object.values(query).some(Boolean);
  const [listResult, countResult] = await Promise.allSettled([
    apiGet("/notifications/", { query, signal }),
    filtered
      ? Promise.reject(new Error(tr("The unread count is not part of a filtered list.")))
      : apiGet("/notifications/unread-count/", { signal }),
  ]);
  // Without the list there is nothing to show, so its failure (including a cancellation) is passed on.
  if (listResult.status === "rejected") throw listResult.reason;
  const items = buildNotifications(listResult.value, new Date(), resolvePath);
  // Use the count of the backend when it is a readable number, otherwise count the unread items of the list.
  const reported =
    countResult.status === "fulfilled"
      ? toNumber(countResult.value?.unread_count, Number.NaN)
      : Number.NaN;
  const unreadCount = Number.isFinite(reported)
    ? Math.max(0, Math.floor(reported))
    : items.filter((item) => item.unread).length;
  return { items, unreadCount };
}

// Load the notifications of a member; every action path is limited to the pages of the member portal.
export async function getMemberNotifications(options = {}) {
  return loadNotificationFeed(resolveNotificationPath, options);
}

// Load the notifications of the signed-in staff member; every action path is limited to the pages of the admin area.
export async function getAdminNotifications(options = {}) {
  return loadNotificationFeed(resolveAdminPath, options);
}

// Load the notifications of the signed-in coach; every action path is limited to the pages of the coach area.
export async function getCoachNotifications(options = {}) {
  return loadNotificationFeed(resolveCoachPath, options);
}

// Load the notifications of the signed-in receptionist; every action path is limited to the pages of the front desk.
export async function getDeskNotifications(options = {}) {
  return loadNotificationFeed(resolveDeskPath, options);
}

// Load the notifications of the signed-in shop manager; every action path is limited to the pages of the shop portal.
export async function getShopNotifications(options = {}) {
  return loadNotificationFeed(resolveShopPath, options);
}

// Load the notifications of the signed-in nutritionist; every action path is limited to the pages of the nutrition portal.
export async function getNutritionNotifications(options = {}) {
  return loadNotificationFeed(resolveNutritionPath, options);
}

// Mark one notification as read on the server.
export async function markNotificationRead(notificationId, { signal } = {}) {
  await apiPostJson(
    `/notifications/${encodeURIComponent(notificationId)}/read/`,
    undefined,
    { signal },
  );
}

// Mark every notification of the member as read on the server.
export async function markAllNotificationsRead({ signal } = {}) {
  await apiPostJson("/notifications/mark-all-read/", undefined, { signal });
}

// Delete one notification; the server answers with an empty body.
export async function deleteNotification(notificationId, { signal } = {}) {
  await apiDelete(`/notifications/${encodeURIComponent(notificationId)}/`, {
    signal,
  });
}

// Load the five notification preferences of the member.
export async function getNotificationPreferences({ signal } = {}) {
  return buildPreferences(
    await apiGet("/notifications/preferences/", { signal }),
  );
}

// Change one preference; only that field is sent, named after the key with the ending "_enabled".
export async function updateNotificationPreference(
  { key, value },
  { signal } = {},
) {
  return buildPreferences(
    await apiPatchJson(
      "/notifications/preferences/",
      { [`${key}_enabled`]: value },
      { signal },
    ),
  );
}

// Load the notifications of the owner; they open no page (the owner dashboard has no pages they point to).
export async function getOwnerNotifications(options = {}) {
  return loadNotificationFeed(() => null, options);
}
