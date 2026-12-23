// The owner dashboard (GET /api/owner/dashboard/?branch=all|<branch>) and staff clock in / out.
import { apiGet, apiPostJson, apiPutJson } from './httpClient';

export const getOwnerDashboard = (branch = 'all', options) =>
  apiGet(`/owner/dashboard/?branch=${encodeURIComponent(branch)}`, options);

export const getClockStatus = (options) => apiGet('/staff/clock/', options);
export const clockInOut = (action, where = {}) => apiPostJson('/staff/clock/', { action, ...where });
export const getClockLocation = (options) => apiGet('/staff/clock/location/', options);
export const setClockLocation = (body) => apiPutJson('/staff/clock/location/', body);

/** The device's position, or throws a message the person can act on. */
export function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('This browser can’t share its location.')); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy || 0) }),
      () => reject(new Error('Allow location for this site so it can check that you are at the gym.')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });
}
