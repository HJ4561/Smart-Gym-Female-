// Import the HTTP helper.
import { apiPostJson } from './httpClient';
// Import the builder of payment intents.
import { buildIntent } from '../utils/buildPaymentsModel';

// Ask the backend to verify a payment with Moyasar; the backend alone decides whether it is paid.
export function verifyMoyasarPayment(paymentId, { signal } = {}) {
  return apiPostJson('/public/payments/moyasar/verify/', { payment_id: paymentId }, { signal });
}

// Convert an identifier that arrives as text from the address (for example "5") into the whole number the backend expects.
function toNumericId(value) {
  return /^\d+$/.test(String(value)) ? Number(value) : value;
}

// Start a purchase of the signed-in member; the server prices it, so the browser never sends a price except for a locker top-up.
// The body carries the purpose and only the identifiers that belong to that purpose.
// businessCustomerId names one saved company of the member and turns the invoice into a company tax invoice; it can accompany any purpose.
export async function createCheckout({ purpose, amount, courseId, sessionId, orderNumber, planId, months, facilityId, videoId, classId, kind, date, businessCustomerId, method } = {}, { signal } = {}) {
  // Every checkout names its purpose.
  const body = { purpose };
  // The amount of a top-up is the only value the member chooses; every other price is read by the server.
  if (purpose === 'locker_topup') body.amount = amount;
  // Send the single identifier of the thing that is paid; course and session identifiers are whole numbers in the backend.
  if (purpose === 'course') body.course_id = toNumericId(courseId);
  if (purpose === 'trainer_session') body.session_id = toNumericId(sessionId);
  if (purpose === 'shop_order') body.order_number = orderNumber;
  // A renewal names the plan and the number of months; both are whole numbers.
  if (purpose === 'renewal') {
    body.plan_id = toNumericId(planId);
    body.months = toNumericId(months);
  }
  // A facility add-on names the facility only; the server prices it from the months left on the membership.
  if (purpose === 'facility_addon') body.facility_id = toNumericId(facilityId);
  // A machine video names the video only.
  if (purpose === 'video') body.video_id = toNumericId(videoId);
  // A class booking names the class and whether the whole class or one session is paid; one session also names its date.
  if (purpose === 'class_pass') {
    body.class_id = toNumericId(classId);
    body.kind = kind;
    if (kind === 'session') body.date = date;
  }
  // A nutrition plan that waits for payment is named by its plan identifier.
  if (purpose === 'nutrition_plan') body.plan_id = toNumericId(planId);
  // A company invoice is requested by the identifier of one saved company; anything that is not a positive whole number is left out.
  const companyId = toNumericId(businessCustomerId);
  if (Number.isInteger(companyId) && companyId > 0) body.business_customer_id = companyId;
  // Paying from locker credit is a choice of method; a top-up is always paid by card, so it never carries a method.
  if (method === 'locker_credit' && purpose !== 'locker_topup') body.method = method;
  return buildIntent(await apiPostJson('/payments/checkout/', body, { signal }));
}

// Link the Moyasar payment to its intent right after the card form is submitted.
export async function attachIntentPayment(intentId, paymentId, { signal } = {}) {
  return buildIntent(await apiPostJson(`/payments/intents/${encodeURIComponent(intentId)}/attach/`, { payment_id: paymentId }, { signal }));
}

// Ask the backend to verify a payment with Moyasar and return the intent it belongs to.
export async function verifyIntentPayment(paymentId, { signal } = {}) {
  return buildIntent(await apiPostJson('/payments/intents/verify/', { payment_id: paymentId }, { signal }));
}
