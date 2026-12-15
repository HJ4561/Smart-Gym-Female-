// Import the shared number and date readers.
import { toLocalIsoDate, toNumber } from "./buildDashboardModel";
// Import the date and money formatters.
import { formatDate } from "./formatDate";
import { formatMoney } from "./formatMoney";
// Import the member routes used by the follow-up buttons of a paid purchase.
import {
  MEMBER_ROUTES,
  buildMachineGuidePath,
  buildMemberPlayerPath,
  buildShopOrdersPath,
} from "../constants/routes";
// Import the plan and add-on models that price a renewal and an add-on.
import { buildRenewalPlan, getRenewalEstimate } from "./buildMembershipModel";
import { buildFacilityAddon } from "./buildFacilityAddonModel";
// Import the price reader of a class, which prices a class booking.
import { getClassPrice } from "./buildClassesModel";
// Import the texts that name the types, statuses, methods and files.
import { paymentsText } from "../data/member/payments";

// Read the texts that the builders need.
const { currency } = paymentsText;
const { labels: methodLabels } = paymentsText.method;
const { typeLabels, statusLabels, unknownType } = paymentsText.ledger;
const { statusLabels: invoiceStatusLabels } = paymentsText.invoices;
const { receiptTitle, invoiceTitle, labels: fileLabels } = paymentsText.files;
const checkoutText = paymentsText.checkout;

// Tell whether a value is a plain object (not null and not a list).
function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
function toText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Convert an identifier into text; texts and finite numbers are accepted, anything else becomes an empty string.
function toIdText(value) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return toText(value);
}

// Turn a code such as "locker_topup" into readable text: underscores become spaces and the first letter is a capital.
function toReadable(value) {
  const text = toText(value).replace(/_/g, " ");
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : "";
}

// Sort a list of objects by a date field, newest first; an unreadable date counts as the oldest moment.
function sortNewestFirst(items, field) {
  // Read the time of an item as a number so the comparison never depends on text order.
  const timeOf = (item) => {
    const time = Date.parse(item[field]);
    return Number.isNaN(time) ? 0 : time;
  };
  // Copy the list first so the input is never changed.
  return [...items].sort((first, second) => timeOf(second) - timeOf(first));
}

// Format a date or a date-time of the backend as a short readable date; an unreadable value gives an empty text.
export function formatPaymentDate(value) {
  // Read the local calendar day of the value first, then let the shared formatter print it.
  const isoDate = toLocalIsoDate(value);
  return isoDate ? formatDate(isoDate) : "";
}

// Format an amount as "SAR 45.99" for the downloaded text files.
function formatFileAmount(amount) {
  return `${currency} ${formatMoney(amount)}`;
}

// Build the line "Label: value" of a downloaded text file.
function fileLine(label, value) {
  return `${label}: ${value}`;
}

// Read the numbers of the summary endpoint; every missing or wrongly typed value becomes zero.
export function buildSummary(raw) {
  // Work with an empty object when the answer is not an object, so no field read can throw.
  const source = isPlainObject(raw) ? raw : {};
  // The locker credit block holds the balance, the cap and the share of the cap that is used.
  const locker = isPlainObject(source.locker_credit)
    ? source.locker_credit
    : {};
  const balance = toNumber(locker.balance);
  const cap = toNumber(locker.max_cap);
  // Use the percent of the backend when it is a readable number, otherwise compute it from the balance and the cap.
  const reported = toNumber(locker.percent_of_cap, Number.NaN);
  const computed = cap > 0 ? (balance / cap) * 100 : 0;
  const percent = Math.min(
    100,
    Math.max(0, Number.isNaN(reported) ? computed : reported),
  );
  // Return the numbers in the shape the page uses.
  return {
    transactions: toNumber(source.total_transactions),
    totalSpent: toNumber(source.total_spent),
    pending: toNumber(source.pending_amount),
    refunded: toNumber(source.refunded_amount),
    pendingInvoices: toNumber(source.pending_invoices),
    balance,
    cap,
    percent,
    // Locker credit is open only when the backend says so; a missing or unexpected value counts as closed.
    lockerEnabled: source.locker_credit_enabled === true,
  };
}

// Turn the payment methods answer into the accepted methods (with labels) and the recently used labels.
export function buildMethods(raw) {
  // Work with an empty object when the answer is not an object.
  const source = isPlainObject(raw) ? raw : {};
  // Keep only the entries that are non empty texts.
  const readList = (list) =>
    Array.isArray(list) ? list.map(toText).filter(Boolean) : [];
  // Give every accepted method its display name; unknown codes are shown with a capital first letter.
  const accepted = readList(source.accepted).map((id) => ({
    id,
    label:
      methodLabels[id.toLowerCase()] ??
      `${id.charAt(0).toUpperCase()}${id.slice(1)}`,
  }));
  return { accepted, recent: readList(source.recent) };
}

// Pick the label and the pill tone of a transaction status.
function describeTransactionStatus(status) {
  // Compare the status without regard to letter case.
  const key = status.toLowerCase();
  if (key === "settled" || key === "paid")
    return { label: statusLabels.paid, tone: "success" };
  if (key === "pending")
    return { label: statusLabels.pending, tone: "warning" };
  if (key === "refunded")
    return { label: statusLabels.refunded, tone: "neutral" };
  if (key === "failed") return { label: statusLabels.failed, tone: "danger" };
  // Any other status shows its own readable text in the neutral tone.
  return { label: toReadable(status), tone: "neutral" };
}

// Keep a receipt address only when it is a secure web address; anything else becomes an empty text, so a link of another kind is never used.
export function toReceiptUrl(value) {
  const text = toText(value);
  return text.startsWith("https://") ? text : "";
}

// Build one transaction of the ledger; the result is null when the answer has no transaction reference.
export function buildTransaction(raw) {
  if (!isPlainObject(raw)) return null;
  // The reference is the public identifier of the transaction; without it the row cannot be addressed.
  const reference = toIdText(raw.transaction_id);
  if (!reference) return null;
  const type = toText(raw.transaction_type);
  const status = toText(raw.status);
  const { label, tone } = describeTransactionStatus(status);
  return {
    id: toIdText(raw.id) || reference,
    reference,
    description: toText(raw.description),
    type,
    typeLabel: typeLabels[type] ?? (toReadable(type) || unknownType),
    method: toText(raw.payment_method_label),
    amount: toNumber(raw.amount),
    subtotal: toNumber(raw.subtotal),
    tax: toNumber(raw.tax_amount),
    status,
    statusLabel: label,
    tone,
    createdAt: toText(raw.created_at),
    memberName: toText(raw.member_name),
    memberEmail: toText(raw.member_email),
    receiptUrl: toReceiptUrl(raw.receipt_url),
  };
}

// Build the whole ledger: unreadable rows are dropped and the newest transaction comes first.
export function buildTransactions(list) {
  if (!Array.isArray(list)) return [];
  return sortNewestFirst(
    list.map(buildTransaction).filter(Boolean),
    "createdAt",
  );
}

// Pick the label and the pill tone of an invoice status.
function describeInvoiceStatus(status) {
  // Compare the status without regard to letter case.
  const key = status.toLowerCase();
  if (key === "paid")
    return { label: invoiceStatusLabels.paid, tone: "success" };
  if (key === "pending" || key === "issued" || key === "unpaid")
    return { label: invoiceStatusLabels.unpaid, tone: "warning" };
  // Any other status shows its own readable text in the neutral tone.
  return { label: toReadable(status), tone: "neutral" };
}

// Build one invoice; the result is null when the answer has no invoice number.
export function buildInvoice(raw) {
  if (!isPlainObject(raw)) return null;
  const number = toIdText(raw.invoice_number);
  if (!number) return null;
  const status = toText(raw.status);
  const { label, tone } = describeInvoiceStatus(status);
  return {
    id: toIdText(raw.id) || number,
    number,
    description: toText(raw.description),
    amount: toNumber(raw.amount),
    tax: toNumber(raw.tax_amount),
    total: toNumber(raw.total),
    status,
    statusLabel: label,
    tone,
    issuedAt: toText(raw.issued_at),
    paidAt: toText(raw.paid_at),
    memberName: toText(raw.member_name),
    receiptUrl: toReceiptUrl(raw.receipt_url),
  };
}

// Build the whole invoice list: unreadable rows are dropped and the newest invoice comes first.
export function buildInvoices(list) {
  if (!Array.isArray(list)) return [];
  return sortNewestFirst(list.map(buildInvoice).filter(Boolean), "issuedAt");
}

// Build a payment intent as returned by the checkout, attach and verify endpoints; the result is null without an identifier.
export function buildIntent(raw) {
  if (!isPlainObject(raw)) return null;
  const id = toIdText(raw.id);
  if (!id) return null;
  // Read an optional identifier and keep it empty (null) when the intent does not carry it.
  const optionalId = (value) => (toIdText(value) === "" ? null : value);
  return {
    id,
    purpose: toText(raw.purpose),
    status: toText(raw.status),
    method: toText(raw.method),
    amount: toNumber(raw.amount),
    currency: toText(raw.currency) || currency,
    description: toText(raw.description),
    failureReason: toText(raw.failure_reason),
    courseId: optionalId(raw.course_id),
    sessionId: optionalId(raw.session_id),
    orderNumber: optionalId(raw.order_number),
    facilityId: optionalId(raw.facility_id),
    paidAt: toText(raw.paid_at),
    // The payment block belongs to Moyasar and must reach the form exactly as the backend sent it.
    payment: isPlainObject(raw.payment) ? raw.payment : null,
  };
}

// Describe what a member is about to pay: its title, its price when the price is known and whether it can be paid at all.
// The class, video and nutrition plan arrive already shaped by their own models; the kind and the date describe a class booking.
export function buildPayable(purpose, id, raw, { months, kind, date } = {}) {
  // Start from a generic description that is used whenever the source of the price is not available.
  const base = {
    purpose,
    id,
    title: checkoutText.genericTitle,
    amount: null,
    payable: true,
    note: "",
  };

  if (purpose === "course" && isPlainObject(raw)) {
    // A course is paid at its listed price and needs a payment only when that price is above zero.
    const amount = toNumber(raw.price);
    return {
      ...base,
      title: toText(raw.title) || base.title,
      amount,
      payable: amount > 0,
      note: amount > 0 ? "" : checkoutText.courseFreeNote,
    };
  }

  if (purpose === "trainer_session" && isPlainObject(raw)) {
    // A session can be paid only while the booking waits for its payment.
    const waiting = toText(raw.status) === "pending_payment";
    return {
      ...base,
      title: checkoutText.sessionTitle(
        toText(raw.trainer_name) || checkoutText.fallbackTrainerName,
      ),
      amount: toNumber(raw.amount_charged),
      payable: waiting,
      note: waiting ? "" : checkoutText.sessionNotPendingNote,
    };
  }

  if (purpose === "shop_order") {
    // An order that could not be read keeps an unknown amount, so only the order number is shown.
    if (!isPlainObject(raw))
      return { ...base, title: checkoutText.shopOrderTitle(toIdText(id)) };
    // An order can be paid only while it waits for its payment; the amount is its total.
    const waiting = toText(raw.status) === "pending";
    return {
      ...base,
      title: checkoutText.shopOrderTitle(
        toIdText(raw.order_number) || toIdText(id),
      ),
      amount: toNumber(raw.total),
      payable: waiting,
      note: waiting ? "" : checkoutText.orderNotPendingNote,
    };
  }

  if (purpose === "renewal") {
    // The plan decides the title and the estimate; a plan that cannot be found leaves the amount unknown.
    const plan = buildRenewalPlan(raw);
    const length = Number(months);
    const estimate = plan ? getRenewalEstimate(plan, length) : null;
    return {
      ...base,
      title: plan
        ? checkoutText.renewalTitle(
            plan.name || checkoutText.renewalFallbackName,
            length,
          )
        : checkoutText.purposes.renewal.title,
      amount: estimate,
      payable: true,
      note: checkoutText.renewalEstimateNote,
    };
  }

  if (purpose === "facility_addon") {
    // An add-on that is not in the list cannot be paid.
    const item = buildFacilityAddon(raw);
    if (!item)
      return {
        ...base,
        title: checkoutText.purposes.facility_addon.title,
        payable: false,
        note: checkoutText.addonMissingNote,
      };
    // The price is the add-on price of the backend; the note explains why a purchase is not possible.
    return {
      ...base,
      title: checkoutText.addonTitle(item.name),
      amount: item.addonPrice,
      payable: item.canBuy,
      note: item.canBuy
        ? ""
        : item.owned
          ? checkoutText.addonOwnedNote
          : item.monthsRemaining < 1
            ? checkoutText.addonNoMonthsNote
            : checkoutText.addonMissingNote,
    };
  }

  if (purpose === "class_pass") {
    // A class that is not in the timetable keeps an unknown amount; the server still decides what is paid.
    if (!isPlainObject(raw))
      return { ...base, title: checkoutText.purposes.class_pass.title };
    const whole = kind === "full";
    const amount = getClassPrice(raw, whole ? "full" : "session");
    // A free class never needs a payment.
    const paid = raw.isPaid === true;
    return {
      ...base,
      title: whole
        ? checkoutText.classFullTitle(toText(raw.name))
        : checkoutText.classSessionTitle(
            toText(raw.name),
            formatPaymentDate(date),
          ),
      amount,
      payable: paid,
      note: paid ? "" : checkoutText.classFreeNote,
    };
  }

  if (purpose === "video") {
    // A video that could not be found keeps an unknown amount.
    if (!isPlainObject(raw))
      return { ...base, title: checkoutText.purposes.video.title };
    // A video can be bought only while it is locked and has a price; an open or plan-included video needs no payment.
    const buyable = raw.canBuy === true;
    return {
      ...base,
      title: checkoutText.videoTitle(toText(raw.title)),
      amount: typeof raw.price === "number" ? raw.price : null,
      payable: buyable,
      note: buyable
        ? ""
        : raw.locked === true
          ? checkoutText.videoIncludedNote
          : checkoutText.videoOwnedNote,
    };
  }

  if (purpose === "nutrition_plan") {
    // A plan that could not be found keeps an unknown amount.
    if (!isPlainObject(raw))
      return { ...base, title: checkoutText.purposes.nutrition_plan.title };
    // A plan can be paid only while it waits for its payment.
    const waiting = raw.awaitingPayment === true;
    return {
      ...base,
      title: checkoutText.nutritionPlanTitle(toText(raw.name)),
      amount: typeof raw.price === "number" ? raw.price : null,
      payable: waiting,
      note: waiting ? "" : checkoutText.planNotPendingNote,
    };
  }

  // Unknown purpose, or a missing source: generic title, unknown amount, payable.
  return base;
}

// Find the place where a paid purchase continues; a course opens its player, a session opens the sessions of the member, an order opens the orders of the shop,
// a machine video opens the machine guide with its machine selected, a class booking opens the classes and a nutrition plan opens the nutrition page.
export function getPurposeLink(purpose, courseId, machineId) {
  if (
    purpose === "course" &&
    courseId !== null &&
    courseId !== undefined &&
    courseId !== ""
  )
    return buildMemberPlayerPath(courseId);
  if (purpose === "trainer_session") return MEMBER_ROUTES.MY_SESSIONS;
  if (purpose === "shop_order") return buildShopOrdersPath();
  // A renewal and an add-on continue on the Membership page, where the new dates show.
  if (purpose === "renewal" || purpose === "facility_addon")
    return MEMBER_ROUTES.MEMBERSHIP;
  if (purpose === "video")
    return machineId !== null && machineId !== undefined && machineId !== ""
      ? buildMachineGuidePath(machineId)
      : MEMBER_ROUTES.MACHINE_GUIDE;
  if (purpose === "class_pass") return MEMBER_ROUTES.CLASSES;
  if (purpose === "nutrition_plan") return MEMBER_ROUTES.NUTRITIONISTS;
  return MEMBER_ROUTES.PAYMENTS;
}

// Read the title and the follow-up button label of a purpose; an unknown purpose uses the generic entry.
export function getPurposeText(purpose) {
  return checkoutText.purposes[purpose] ?? checkoutText.purposes.fallback;
}

// Build the text of a receipt file from one transaction; it never contains a payment identifier.
export function formatReceipt(transaction) {
  // Work with an empty object when the transaction is missing, so the text is still built.
  const source = isPlainObject(transaction) ? transaction : {};
  const lines = [
    receiptTitle,
    "",
    fileLine(fileLabels.reference, toText(source.reference)),
    fileLine(fileLabels.date, formatPaymentDate(source.createdAt)),
    fileLine(fileLabels.description, toText(source.description)),
    fileLine(fileLabels.type, toText(source.typeLabel)),
    fileLine(fileLabels.method, toText(source.method)),
    fileLine(fileLabels.subtotal, formatFileAmount(toNumber(source.subtotal))),
    fileLine(fileLabels.tax, formatFileAmount(toNumber(source.tax))),
    fileLine(fileLabels.total, formatFileAmount(toNumber(source.amount))),
    fileLine(fileLabels.status, toText(source.statusLabel)),
    fileLine(fileLabels.member, toText(source.memberName)),
  ];
  return lines.join("\n");
}

// Build the text of an invoice file from one invoice of the list.
export function formatInvoiceText(invoice) {
  // Work with an empty object when the invoice is missing, so the text is still built.
  const source = isPlainObject(invoice) ? invoice : {};
  const lines = [
    invoiceTitle,
    "",
    fileLine(fileLabels.invoiceNumber, toText(source.number)),
    fileLine(fileLabels.issued, formatPaymentDate(source.issuedAt)),
    // The paid date is listed only for invoices that carry one.
    ...(toText(source.paidAt)
      ? [fileLine(fileLabels.paidOn, formatPaymentDate(source.paidAt))]
      : []),
    fileLine(fileLabels.description, toText(source.description)),
    fileLine(fileLabels.member, toText(source.memberName)),
    fileLine(fileLabels.amount, formatFileAmount(toNumber(source.amount))),
    fileLine(fileLabels.tax, formatFileAmount(toNumber(source.tax))),
    fileLine(fileLabels.total, formatFileAmount(toNumber(source.total))),
    fileLine(fileLabels.status, toText(source.statusLabel)),
  ];
  return lines.join("\n");
}

// Pick the message to show when a checkout request fails: the sentence of the backend when there is one, otherwise a generic text.
export function getCheckoutErrorMessage(error) {
  const detail = toText(error?.detail);
  return detail || checkoutText.errorMessage;
}

// Decide which phase the result page shows for a verified intent.
// Paid and failed are final. A pending or missing status keeps waiting until the last check, which ends as a timeout.
// Any other text, such as a payment flagged for a manual check, is final too because only a person can settle it.
export function describeIntentPhase(intent, finalAttempt) {
  const status = toText(intent?.status);
  if (status === "paid") return "paid";
  if (status === "failed") return "failed";
  if (status !== "" && status !== "pending") return "review";
  return finalAttempt ? "timeout" : "pending";
}
