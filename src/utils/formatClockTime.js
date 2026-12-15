// Time zone of the branch; every clock time in the admin area is shown in it.
const ADMIN_TIME_ZONE = 'Asia/Riyadh';

// Format a moment (ISO string) as a clock time of the branch, for example "10:42 AM".
export function formatClockTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: ADMIN_TIME_ZONE });
}
