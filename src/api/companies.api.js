// Import the HTTP helpers.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
// Import the builders of the company answers.
import { buildCompanies, buildCompany } from '../utils/buildCompaniesModel';

// Load the companies the member saved for tax invoices and whether company invoices are switched on.
export async function getCompanies({ signal } = {}) {
  return buildCompanies(await apiGet('/zatca/companies/', { signal }));
}

// Save a new company; the body holds the fields of the company with the names of the backend. The answer is the saved company.
export async function createCompany(values, { signal } = {}) {
  return buildCompany(await apiPostJson('/zatca/companies/', values, { signal }));
}

// Change a saved company; the body holds only the fields that changed. The answer is the changed company.
export async function updateCompany(id, values, { signal } = {}) {
  return buildCompany(await apiPatchJson(`/zatca/companies/${encodeURIComponent(id)}/`, values, { signal }));
}

// Remove a saved company; the backend answers with no body.
export async function deleteCompany(id, { signal } = {}) {
  await apiDelete(`/zatca/companies/${encodeURIComponent(id)}/`, { signal });
}
