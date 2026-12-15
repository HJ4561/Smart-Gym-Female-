// Import the HTTP helpers, the error class and the model builders.
import { ApiError, apiDelete, apiDownload, apiGet, apiPatchJson, apiPostForm, apiPostJson } from './httpClient';
import { buildRetryResult, buildZatcaCompanies, buildZatcaCompany, buildZatcaDocument, buildZatcaDocumentDetail, buildZatcaDocuments, buildZatcaEvents, buildZatcaStatus } from '../utils/buildZatcaModel';
import { t as tr } from '../i18n/translate';

// Base path of the e-invoicing endpoints of the admin console.
const BASE = '/admin/zatca';

// Build the path of a call on a device that is being connected.
const onboardPath = (deviceId, step) => `${BASE}/onboard/${encodeURIComponent(deviceId)}/${step}/`;
// Build the path of a call on one document.
const documentPath = (id, suffix = '') => `${BASE}/documents/${encodeURIComponent(id)}/${suffix}`;

// Load the status object: the seller details, the switch, the devices, the compliance checks and the counters.
export async function getZatcaStatus({ signal } = {}) {
  return buildZatcaStatus(await apiGet(`${BASE}/status/`, { signal }));
}

// Save the changed seller details and the switch; the answer is the whole status object.
export async function saveZatcaSettings(changes, { signal } = {}) {
  return buildZatcaStatus(await apiPatchJson(`${BASE}/settings/`, changes, { signal }));
}

// Upload the receipt logo as the multipart field "logo"; the answer is the whole status object.
export async function uploadZatcaLogo(file, { signal } = {}) {
  const form = new FormData();
  form.append('logo', file);
  return buildZatcaStatus(await apiPostForm(`${BASE}/logo/`, form, { signal }));
}

// Remove the receipt logo; the answer is the whole status object.
export async function removeZatcaLogo({ signal } = {}) {
  return buildZatcaStatus(await apiDelete(`${BASE}/logo/`, { signal }));
}

// Step 1: start the connection of a new device; the body is { environment, b2b, confirm_production? }.
export async function startZatcaOnboarding(body, { signal } = {}) {
  return buildZatcaStatus(await apiPostJson(`${BASE}/onboard/start/`, body, { signal }));
}

// Step 2: send the one-time code of the Fatoora portal.
export async function submitZatcaOtp(deviceId, otp, { signal } = {}) {
  return buildZatcaStatus(await apiPostJson(onboardPath(deviceId, 'otp'), { otp }, { signal }));
}

// Step 3: let ZATCA check the sample documents of the device.
export async function runZatcaChecks(deviceId, { signal } = {}) {
  return buildZatcaStatus(await apiPostJson(onboardPath(deviceId, 'checks'), undefined, { signal }));
}

// Step 4: get the production certificate.
export async function getZatcaProductionCertificate(deviceId, { signal } = {}) {
  return buildZatcaStatus(await apiPostJson(onboardPath(deviceId, 'production'), undefined, { signal }));
}

// Step 5: make the device the active one.
export async function activateZatcaDevice(deviceId, { signal } = {}) {
  return buildZatcaStatus(await apiPostJson(onboardPath(deviceId, 'activate'), undefined, { signal }));
}

// Load one page of the invoice log; only the filters that are set are sent.
// "from" and "to" are issue dates (YYYY-MM-DD), both days included.
export async function getZatcaDocuments({ page = 1, q = '', status = '', type = '', from = '', to = '', signal } = {}) {
  const query = { page: page > 1 ? page : undefined, q: q || undefined, status: status || undefined, type: type || undefined, from: from || undefined, to: to || undefined };
  return buildZatcaDocuments(await apiGet(`${BASE}/documents/`, { query, signal }));
}

// Load one document with its lines, totals and the messages of ZATCA; an answer that is not a document is treated as "not found".
export async function getZatcaDocument(id, { signal } = {}) {
  const detail = buildZatcaDocumentDetail(await apiGet(documentPath(id), { signal }));
  if (detail === null) throw new ApiError({ status: 404, detail: tr('The document could not be found.') });
  return detail;
}

// Download the signed XML of a document, or its cleared copy; the answer holds the blob and the file name of the backend.
export async function downloadZatcaXml(id, { cleared = false, signal } = {}) {
  return apiDownload(documentPath(id, 'xml/'), { query: { copy: cleared ? 'cleared' : undefined }, signal });
}

// Send a waiting document now; the answer is the document.
export async function sendZatcaDocument(id, { signal } = {}) {
  return buildZatcaDocument(await apiPostJson(documentPath(id, 'send/'), undefined, { signal }));
}

// Add a debit note to an invoice; the body is { amount, reason, description?, collected_with }. The answer is the new debit note.
export async function createZatcaDebitNote(id, body, { signal } = {}) {
  return buildZatcaDocument(await apiPostJson(documentPath(id, 'debit/'), body, { signal }));
}

// Send everything that is due again; the answer holds the four counters and the new counters of the log.
export async function retryZatcaDocuments({ signal } = {}) {
  return buildRetryResult(await apiPostJson(`${BASE}/retry/`, undefined, { signal }));
}

// Load the activity list.
export async function getZatcaEvents({ signal } = {}) {
  return buildZatcaEvents(await apiGet(`${BASE}/events/`, { signal }));
}

// Load the companies that members saved for company invoices; only the filters that are set are sent.
export async function getZatcaCompanies({ q = '', member = '', signal } = {}) {
  return buildZatcaCompanies(await apiGet(`${BASE}/companies/`, { query: { q: q || undefined, member: member || undefined }, signal }));
}

// Add a company on behalf of a member; the body holds the fields of the company and the owner_id.
export async function createZatcaCompany(body, { signal } = {}) {
  return buildZatcaCompany(await apiPostJson(`${BASE}/companies/`, body, { signal }));
}

// Change a company; the body holds only the changed fields.
export async function updateZatcaCompany(id, changes, { signal } = {}) {
  return buildZatcaCompany(await apiPatchJson(`${BASE}/companies/${encodeURIComponent(id)}/`, changes, { signal }));
}

// Remove a company; the backend answers without a body.
export async function deleteZatcaCompany(id, { signal } = {}) {
  await apiDelete(`${BASE}/companies/${encodeURIComponent(id)}/`, { signal });
}
