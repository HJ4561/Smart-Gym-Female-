// Import the number readers and the helpers that the model shares with the other screens.
import { toNumber } from './buildDashboardModel';
import { getInitials } from './getInitials';
import { humanizeCode } from './humanizeCode';
import { getGymDateText } from './formatSessionTime';
import { adminStaffText } from '../data/admin/staff';
import { ROLES } from '../constants/roles';

// Names of the backend fields that belong to the form fields, so the messages of the backend show under the right control.
export const STAFF_FIELD_KEYS = {
  email: 'email',
  firstName: 'first_name',
  lastName: 'last_name',
  phone: 'phone',
  role: 'role',
  department: 'department',
  password: 'password',
  modules: 'modules',
  status: 'status',
  shiftStart: 'shift_start',
  shiftEnd: 'shift_end',
  joinedAt: 'joined_at',
  notes: 'notes',
};

// Pattern of an address that is accepted before the request is sent; the backend makes the final decision.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Patterns of a shift time and of a calendar date.
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/;
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

// Tell whether two lists hold the same keys, in any order.
const sameKeys = (first, second) => first.length === second.length && first.every((key) => second.includes(key));

// Convert a value into trimmed text; anything that is not a text becomes an empty string.
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

// Tell whether the two-step verification of a member is set up; the backend sends null until the member has set it up.
function readTwoFactor(value) {
  if (!value) return false;
  if (typeof value === 'object') return value.enabled !== false;
  return !['none', 'off', 'disabled', 'setup'].includes(String(value).toLowerCase());
}

// Read a shift time as "HH:MM"; anything else gives an empty text.
function readShift(value) {
  const match = TIME_PATTERN.exec(toText(value));
  return match ? `${match[1]}:${match[2]}` : '';
}

// Read a joining date as "YYYY-MM-DD" without any time zone shift; anything else gives an empty text.
function readDate(value) {
  const match = DATE_PATTERN.exec(toText(value));
  return match ? `${match[1]}-${match[2]}-${match[3]}` : '';
}

// Tell whether a "YYYY-MM-DD" text is a real calendar date; a date such as 2026-02-31 is rejected because it would roll over to the next month.
function isRealDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return false;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return date.getUTCFullYear() === Number(match[1]) && date.getUTCMonth() === Number(match[2]) - 1 && date.getUTCDate() === Number(match[3]);
}

// Build the plain staff member of the screen from one backend member; it never throws for missing or wrongly typed fields.
// "id" is the number used in the URL: the user id when it exists, else the id of the item.
export function buildAdminStaffMember(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const firstName = toText(source.first_name);
  const lastName = toText(source.last_name);
  const fullName = toText(source.user_name) || `${firstName} ${lastName}`.trim();
  const role = toText(source.role);
  const department = toText(source.department);
  return {
    id: source.user_id ?? source.id ?? null,
    userId: source.user_id ?? null,
    fullName,
    firstName,
    lastName,
    email: toText(source.user_email),
    phone: toText(source.phone),
    initials: toText(source.initials) || getInitials(fullName),
    role,
    roleLabel: toText(source.role_label) || humanizeCode(role),
    department,
    departmentLabel: toText(source.department_label) || humanizeCode(department),
    status: toText(source.status).toLowerCase() || 'active',
    shiftStart: readShift(source.shift_start),
    shiftEnd: readShift(source.shift_end),
    joinedAt: readDate(source.joined_at),
    notes: toText(source.notes),
    // Keys of the front desk modules the member may use; only a receptionist has them.
    modules: Array.isArray(source.modules) ? source.modules.filter((key) => typeof key === 'string') : [],
    // Sign-in facts: whether the member can sign in, the last sign-in moment and whether the two-step verification is set up.
    canSignIn: Boolean(source.can_sign_in),
    lastLogin: toText(source.last_login) || null,
    twoFactorEnabled: readTwoFactor(source.two_factor),
  };
}

// Build the figures of the statistic tiles from the answer of the statistics endpoint.
export function buildStaffStats(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const byRole = source.by_role && typeof source.by_role === 'object' ? source.by_role : {};
  return {
    total: toNumber(source.total),
    onShiftNow: toNumber(source.on_shift_now),
    onLeave: toNumber(source.on_leave),
    suspended: toNumber(source.suspended),
    hoursNotSet: toNumber(source.hours_not_set),
    averageTenureYears: toNumber(source.avg_tenure_years),
    byRole: Object.fromEntries(Object.entries(byRole).map(([role, count]) => [role, toNumber(count)])),
  };
}

// Turn a member into the text draft that fills the form fields; without a member the draft is empty.
export function buildStaffDraft(member) {
  if (!member) return { email: '', firstName: '', lastName: '', phone: '', role: '', password: '', modules: [], status: 'active', shiftStart: '', shiftEnd: '', joinedAt: '', notes: '' };
  return {
    email: member.email,
    firstName: member.firstName,
    lastName: member.lastName,
    phone: member.phone,
    role: member.role,
    password: '',
    modules: [...member.modules],
    status: member.status,
    shiftStart: member.shiftStart,
    shiftEnd: member.shiftEnd,
    joinedAt: member.joinedAt,
    notes: member.notes,
  };
}

// Check the draft of the staff form; "roles" lists the options of the role select.
// The result is { error: { field: text } } or { values }.
export function parseStaffDraft(draft, { isEdit = false, roles = [], statuses = adminStaffText.form.statusOptions } = {}) {
  const { limits, errors: texts, phonePrefix } = adminStaffText.form;
  const errors = {};
  const email = draft.email.trim();
  const firstName = draft.firstName.trim();
  const lastName = draft.lastName.trim();
  const phone = draft.phone.trim();
  const notes = draft.notes.trim();

  // The email is only checked while a member is added, because it is read only while one is edited.
  if (!isEdit) {
    if (!email) errors.email = texts.emailRequired;
    else if (!EMAIL_PATTERN.test(email)) errors.email = texts.emailInvalid;
  }
  if (!firstName) errors.firstName = texts.firstNameRequired;
  else if (firstName.length > limits.name) errors.firstName = texts.firstNameLong;
  if (!lastName) errors.lastName = texts.lastNameRequired;
  else if (lastName.length > limits.name) errors.lastName = texts.lastNameLong;
  if (phone.length > limits.phone) errors.phone = texts.phoneLong;
  else if (phone.startsWith(phonePrefix) && !/^5\d{8}$/.test(phone.slice(phonePrefix.length).replace(/\D/g, ''))) errors.phone = texts.phoneInvalid;

  if (!roles.some((item) => item === draft.role)) errors.role = texts.roleRequired;
  if (!statuses.some((item) => item.value === draft.status)) errors.status = texts.statusInvalid;

  // The password is optional; when given it needs the length and the mix of characters the backend requires.
  const password = draft.password ?? '';
  if (password) {
    if (password.length < limits.passwordMin) errors.password = texts.passwordShort;
    else if (password.length > limits.passwordMax) errors.password = texts.passwordLong;
    else if (/^\d+$/.test(password)) errors.password = texts.passwordNumeric;
  }

  // The shift needs both times or none, and it ends after it starts.
  const start = draft.shiftStart.trim();
  const end = draft.shiftEnd.trim();
  if (Boolean(start) !== Boolean(end)) errors.shiftEnd = texts.shiftBoth;
  else if (start && end && start === end) errors.shiftEnd = texts.shiftSame;

  // The starting date, when given, must be a real date that is not in the future.
  const joinedAt = draft.joinedAt.trim();
  if (joinedAt) {
    if (!isRealDate(joinedAt)) errors.joinedAt = texts.joinedInvalid;
    else if (joinedAt > getGymDateText()) errors.joinedAt = texts.joinedFuture;
  }

  if (notes.length > limits.notes) errors.notes = texts.notesLong;

  if (Object.keys(errors).length) return { error: errors };
  return { values: { email, firstName, lastName, phone, role: draft.role, password, modules: [...(draft.modules ?? [])], status: draft.status, shiftStart: start, shiftEnd: end, joinedAt, notes } };
}

// Build the backend body of a staff member from validated values.
// Without an original member the body of a new member is built (empty optional values are left out);
// with one, only the fields that changed are included and a changed shift is sent with both times.
export function buildStaffBody(values, original) {
  if (!original) {
    const body = { email: values.email, first_name: values.firstName, last_name: values.lastName, role: values.role };
    if (values.phone) body.phone = values.phone;
    if (values.password) body.password = values.password;
    if (values.role === ROLES.RECEPTIONIST) body.modules = values.modules;
    if (values.shiftStart && values.shiftEnd) {
      body.shift_start = values.shiftStart;
      body.shift_end = values.shiftEnd;
    }
    if (values.joinedAt) body.joined_at = values.joinedAt;
    return body;
  }
  const changes = {};
  if (values.firstName !== original.firstName) changes.first_name = values.firstName;
  if (values.lastName !== original.lastName) changes.last_name = values.lastName;
  if (values.phone !== original.phone) changes.phone = values.phone;
  if (values.role !== original.role) changes.role = values.role;
  if (values.password) changes.password = values.password;
  // A receptionist sends the ticked modules when they differ from the saved ones or when the member has just become a receptionist.
  if (values.role === ROLES.RECEPTIONIST && (original.role !== ROLES.RECEPTIONIST || !sameKeys(values.modules, original.modules))) changes.modules = values.modules;
  if (values.status !== original.status) changes.status = values.status;
  if (values.shiftStart && values.shiftEnd && (values.shiftStart !== original.shiftStart || values.shiftEnd !== original.shiftEnd)) {
    changes.shift_start = values.shiftStart;
    changes.shift_end = values.shiftEnd;
  }
  if (values.notes !== original.notes) changes.notes = values.notes;
  if (values.joinedAt && values.joinedAt !== original.joinedAt) changes.joined_at = values.joinedAt;
  return changes;
}

// Build the body of the second request that follows the creation of a member: the status and the notes, which the creation request does not accept.
// A status of active and empty notes need no second request.
export function buildStaffFollowUp(values) {
  const changes = {};
  if (values.status && values.status !== 'active') changes.status = values.status;
  if (values.notes) changes.notes = values.notes;
  return changes;
}
