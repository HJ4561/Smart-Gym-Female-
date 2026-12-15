// Import the HTTP helpers and the model builders.
import { ApiError, apiPostForm, apiPostJson } from './httpClient';
import { buildWalkInQuote, buildWalkInResult } from '../utils/buildWalkInResult';

// Ask the backend for the price of a plan and length, with the extra facilities when there are any.
// The facilities are first sent as the comma separated text that the signup uses; when the backend refuses that form as invalid, the same request is sent once more with the facilities as a list of numbers.
export async function getWalkInQuote({ planId, months, facilityIds = [], signal } = {}) {
  const body = { plan: planId, duration_months: months };
  if (facilityIds.length === 0) {
    return buildWalkInQuote(await apiPostJson('/admin/desk/walk-in/quote/', body, { signal }));
  }
  try {
    return buildWalkInQuote(await apiPostJson('/admin/desk/walk-in/quote/', { ...body, facilities: facilityIds.join(',') }, { signal }));
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 400) throw error;
    return buildWalkInQuote(await apiPostJson('/admin/desk/walk-in/quote/', { ...body, facilities: facilityIds.map(Number) }, { signal }));
  }
}

// Sign a person up at the desk; the member is created, paid and active at once.
export async function createWalkIn(formData) {
  return buildWalkInResult(await apiPostForm('/admin/desk/walk-in/', formData));
}
