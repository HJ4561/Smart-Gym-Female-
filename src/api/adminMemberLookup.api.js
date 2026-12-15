// Import the HTTP helpers and the model builders.
import { ApiError, apiGet, apiPostJson } from './httpClient';
import { buildCheckIn, buildLookup } from '../utils/buildLookupModel';

// Base path of the front desk endpoints of the admin console.
const BASE = '/admin/registrations-api';

// Find a member by Iqama number or by a scanned pass.
// A found member gives { found: true, ...model }; an unknown number or a signup that is not approved yet gives { found: false, reason, registration }; every other failure throws.
export async function lookupMember({ iqama, pass, signal }) {
  try {
    const raw = await apiGet(`${BASE}/members/lookup/`, { query: pass ? { pass } : { iqama }, signal });
    if (raw?.found === false) return { found: false, reason: typeof raw.reason === 'string' ? raw.reason : 'not_found', registration: raw.registration ?? null };
    return { found: true, ...buildLookup(raw) };
  } catch (error) {
    // The backend answers 404 with a body that explains why nobody was found; that is a result, not an error.
    if (error instanceof ApiError && error.status === 404 && error.body?.found === false) {
      return { found: false, reason: typeof error.body.reason === 'string' ? error.body.reason : 'not_found', registration: error.body.registration ?? null };
    }
    throw error;
  }
}

// Check a member in; no facility or zone is chosen on the desk.
// A member on the first visit is refused with the reason "first_visit" until the identity was checked: the caller verifies it first, or sets idChecked to confirm it in the same request.
export async function checkInMember({ id, idChecked = false }) {
  const body = idChecked ? { id_checked: true } : {};
  const checkIn = buildCheckIn(await apiPostJson(`${BASE}/members/${encodeURIComponent(id)}/check-in/`, body));
  if (!checkIn) throw new ApiError({ status: 502 });
  return checkIn;
}

// Check a member out of an open check-in; the body is empty.
export async function checkOutMember({ checkInId }) {
  const checkIn = buildCheckIn(await apiPostJson(`${BASE}/check-ins/${encodeURIComponent(checkInId)}/check-out/`));
  if (!checkIn) throw new ApiError({ status: 502 });
  return checkIn;
}

// Record that the desk has seen the Iqama card and that the face matches the photo; both checks must be confirmed.
export async function verifyMemberIdentity({ id, iqamaChecked, photoChecked }) {
  return apiPostJson(`/admin/members/${encodeURIComponent(id)}/verify-identity/`, { iqama_checked: iqamaChecked === true, photo_checked: photoChecked === true });
}
