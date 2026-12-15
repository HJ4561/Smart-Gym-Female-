// Import React helpers.
import { useCallback, useMemo } from 'react';
// Import the router hook that reads and changes the query string.
import { useSearchParams } from 'react-router-dom';
// Import the check that tells a real calendar date from a text.
import { isDateText } from '../utils/buildClassDates';

// Purposes a pay link may carry; a renewal link also carries the number of months, a class booking its kind and a machine video its machine.
const ALLOWED_PURPOSES = ['course', 'trainer_session', 'shop_order', 'renewal', 'facility_addon', 'video', 'class_pass', 'nutrition_plan'];
// Purposes whose identifier is always a whole number.
const NUMERIC_ID_PURPOSES = ['video', 'class_pass', 'nutrition_plan'];
// Lengths of a renewal in months that the backend accepts.
const ALLOWED_MONTHS = [1, 3, 6, 12];
// Kinds of a class booking: the whole class or one session of it.
const CLASS_KINDS = ['full', 'session'];
// Names of the query values that belong to a pay link, in the order they are removed again.
const PAY_PARAMS = ['pay', 'id', 'months', 'kind', 'date', 'machine'];

// Tell whether a text is a plain whole number such as "12"; values such as "3.5" or "3abc" are refused.
const isWholeNumber = (text) => /^\d+$/.test(text);

// Read the pay link of the payments page (?pay=<purpose>&id=<id>).
// A renewal link adds &months=<months>, a class booking adds &kind=<full|session> and, for one session, &date=<year-month-day>, and a machine video may add &machine=<id>.
// The request is null for an unknown purpose, a missing or invalid value, so a broken link is ignored silently.
export function usePayRequest() {
  // Read the query string and its setter from the router.
  const [params, setParams] = useSearchParams();
  const purpose = params.get('pay');
  const id = (params.get('id') ?? '').trim();
  const monthsText = (params.get('months') ?? '').trim();
  const kind = (params.get('kind') ?? '').trim();
  const date = (params.get('date') ?? '').trim();
  const machine = (params.get('machine') ?? '').trim();

  // Build the request only for an allowed purpose with a non empty id and with the extra values that the purpose needs.
  const request = useMemo(() => {
    if (!ALLOWED_PURPOSES.includes(purpose) || !id) return null;
    // Videos, class bookings and nutrition plans are identified by a whole number.
    if (NUMERIC_ID_PURPOSES.includes(purpose) && !isWholeNumber(id)) return null;
    if (purpose === 'renewal') {
      // Only plain whole numbers count, so values such as "3.5" or "3abc" are refused.
      const months = isWholeNumber(monthsText) ? Number(monthsText) : Number.NaN;
      return ALLOWED_MONTHS.includes(months) ? { purpose, id, months } : null;
    }
    if (purpose === 'class_pass') {
      // A booking is for the whole class or for one session; one session also needs a real date.
      if (!CLASS_KINDS.includes(kind)) return null;
      if (kind === 'session') return isDateText(date) ? { purpose, id, kind, date } : null;
      return { purpose, id, kind };
    }
    // The machine of a video is only used to find its price, so an unreadable machine is left out instead of refusing the link.
    if (purpose === 'video') return isWholeNumber(machine) ? { purpose, id, machine } : { purpose, id };
    return { purpose, id };
  }, [purpose, id, monthsText, kind, date, machine]);

  // Remove the parameters from the address; the history entry is replaced, so the back button never reopens the panel.
  const clear = useCallback(() => {
    // Leave the address alone when there is nothing to remove.
    if (!PAY_PARAMS.some((name) => params.has(name))) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        PAY_PARAMS.forEach((name) => next.delete(name));
        return next;
      },
      { replace: true },
    );
  }, [params, setParams]);

  return { request, clear };
}
