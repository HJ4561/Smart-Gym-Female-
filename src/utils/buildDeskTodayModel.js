// Import the number converter shared by the data builders.
import { toNumber } from './buildDashboardModel';

// Read one counter of the answer; a counter the backend did not send (its module is not ticked) is null.
function readCounter(raw, key) {
  if (raw === null || typeof raw !== 'object' || !(key in raw)) return null;
  return Math.max(0, Math.floor(toNumber(raw[key], 0)));
}

// Build the model of the home page of the front desk from the answer of the "today" endpoint.
// The backend only sends the counters of the modules the receptionist may use, so every counter is a number or null.
export function buildDeskTodayModel(raw) {
  return {
    signupsWaiting: readCounter(raw, 'signups_waiting'),
    checkedInNow: readCounter(raw, 'checked_in_now'),
    checkInsToday: readCounter(raw, 'check_ins_today'),
    firstVisitsWaiting: readCounter(raw, 'first_visits_waiting'),
    walkInsToday: readCounter(raw, 'walk_ins_today'),
  };
}
