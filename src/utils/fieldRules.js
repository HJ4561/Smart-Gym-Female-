// Central catalogue of the input rules of the whole project: which characters a field accepts, how long it may be and when its content counts as valid.
// Every form control reads its rule from here, so the same kind of field behaves the same on every screen.

// Import the shared Saudi mobile number check.
import { isSaudiMobile, SAUDI_MOBILE_MESSAGE } from './saudiMobile';
import { t as tr } from '../i18n/translate';

// Control characters (except the line break of multi-line fields) never belong to a text.
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// Characters that can be part of a name of a person: letters of any language, combining marks, spaces, dots, apostrophes and hyphens.
const NAME_CHARACTER = /[\p{L}\p{M}\s.'’-]/u;
// Characters that can be part of the title of a thing such as a class, a product or a course.
const TITLE_CHARACTER = /[\p{L}\p{M}\p{N}\s&.,'’:;!?/()+#%@_-]/u;
// Characters of a phone number: digits, a plus sign, spaces, dashes and brackets.
const PHONE_CHARACTER = /[0-9+\s()-]/;
// Shape of an e-mail address: a local part, one at sign and a domain with at least one dot and a top-level domain of two letters or more.
const EMAIL_SHAPE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

// Remove control characters, the spaces in front of the text and repeated spaces; a single trailing space stays so the next word can be typed.
function tidyText(value, { multiline = false } = {}) {
  // Strip control characters; line breaks survive only in multi-line fields.
  let text = value.replace(CONTROL_CHARACTERS, '');
  if (!multiline) text = text.replace(/[\r\n\t]+/g, ' ');
  // Drop leading spaces and collapse runs of spaces.
  text = text.replace(/^\s+/, '');
  text = multiline ? text.replace(/[ \t]{2,}/g, ' ') : text.replace(/\s{2,}/g, ' ');
  return text;
}

// Keep only the characters that match the allowed pattern.
function keepAllowed(text, allowed) {
  return [...text].filter((character) => allowed.test(character)).join('');
}

// Keep only the first hyphen of a text, so a backup code never holds more than one separator.
function keepFirstHyphen(text) {
  const first = text.indexOf('-');
  return first === -1 ? text : text.slice(0, first + 1) + text.slice(first + 1).replace(/-/g, '');
}

// Shape a typed number: digits and one decimal point, with a limited number of decimals and no useless leading zeros.
function tidyNumber(value, { decimals = 0, maxLength }) {
  // A comma counts as a decimal point; everything else that is not a digit or a point is dropped.
  let text = value.replace(/,/g, '.').replace(/[^0-9.]/g, '');
  // Keep only the first decimal point.
  const firstPoint = text.indexOf('.');
  if (firstPoint !== -1) text = text.slice(0, firstPoint + 1) + text.slice(firstPoint + 1).replace(/\./g, '');
  // Whole-number fields accept no decimal point at all.
  if (decimals === 0) text = text.replace(/\./g, '');
  // Cut the decimals to the allowed count.
  if (decimals > 0 && text.includes('.')) {
    const [whole, fraction] = text.split('.');
    text = `${whole}.${fraction.slice(0, decimals)}`;
  }
  // A number that starts with the decimal point gets a leading zero; other leading zeros are removed.
  if (text.startsWith('.')) text = `0${text}`;
  text = text.replace(/^0+(?=\d)/, '');
  return maxLength ? text.slice(0, maxLength) : text;
}

// Base definitions of the rule kinds; a field can override the limits (maxLength, min, max, decimals).
const RULE_KINDS = {
  // Single-line free text such as a note, a location or an alt text.
  text: {
    maxLength: 100,
    sanitize: (value) => tidyText(value),
    blockedMessage: tr('This character is not allowed here.'),
  },
  // Name of a person.
  personName: {
    maxLength: 60,
    sanitize: (value) => tidyText(keepAllowed(value.replace(CONTROL_CHARACTERS, ''), NAME_CHARACTER)),
    blockedMessage: tr('Only letters, spaces, dots, apostrophes and hyphens are allowed in a name.'),
    validate: (value) => {
      const text = value.trim();
      if (text.length < 2) return tr('Enter at least 2 letters.');
      if (!/\p{L}/u.test(text)) return tr('A name must contain letters.');
      return '';
    },
  },
  // Title of a thing: a class, a product, a course, a category.
  title: {
    maxLength: 100,
    sanitize: (value) => tidyText(keepAllowed(value.replace(CONTROL_CHARACTERS, ''), TITLE_CHARACTER)),
    blockedMessage: 'Only letters, numbers, spaces and the characters & . , \' : ; ! ? / ( ) + # % @ _ - are allowed.',
    validate: (value) => {
      const text = value.trim();
      if (text.length < 2) return tr('Enter at least 2 characters.');
      if (!/[\p{L}\p{N}]/u.test(text)) return tr('This field must contain letters or numbers.');
      return '';
    },
  },
  // Phone number in international or local form.
  phone: {
    maxLength: 20,
    sanitize: (value) => {
      // Keep the allowed characters, collapse spaces and allow the plus sign only at the very beginning.
      const kept = keepAllowed(value.replace(CONTROL_CHARACTERS, ''), PHONE_CHARACTER).replace(/\s{2,}/g, ' ').replace(/^\s+/, '');
      return kept.replace(/\+/g, (sign, index) => (index === 0 ? sign : ''));
    },
    blockedMessage: tr('Only digits, spaces and the characters + - ( ) are allowed in a phone number.'),
    hint: tr('Include the country code, for example +966 50 123 4567.'),
    validate: (value) => {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 7 || digits.length > 15) return tr('Enter a valid phone number with 7 to 15 digits, for example +966 50 123 4567.');
      return '';
    },
  },
  // Saudi mobile number typed in one field, with the local zero or the country code in front.
  saudiPhone: {
    maxLength: 20,
    sanitize: (value) => value.replace(CONTROL_CHARACTERS, '').replace(/[^\d\s+-]/g, '').replace(/\s{2,}/g, ' ').replace(/^\s+/, '').replace(/\+/g, (sign, index) => (index === 0 ? sign : '')),
    blockedMessage: tr('Only digits, spaces and the characters + - are allowed in a phone number.'),
    hint: tr('A Saudi mobile number, for example 05X XXX XXXX or +966 5X XXX XXXX.'),
    validate: (value) => (isSaudiMobile(value) ? '' : SAUDI_MOBILE_MESSAGE),
  },
  // Saudi mobile number typed next to a fixed country code: nine digits that start with 5.
  saudiMobile: {
    maxLength: 9,
    sanitize: (value) => value.replace(/\D/g, ''),
    blockedMessage: tr('Only digits (0-9) are allowed.'),
    hint: tr('Nine digits that start with 5, without the country code.'),
    inputMode: 'tel',
    validate: (value) => (/^5\d{8}$/.test(value) ? '' : tr('Enter a nine-digit mobile number that starts with 5.')),
  },
  // E-mail address.
  email: {
    maxLength: 254,
    sanitize: (value) => value.replace(/\s/g, '').replace(CONTROL_CHARACTERS, ''),
    blockedMessage: tr('An e-mail address cannot contain spaces.'),
    validate: (value) => {
      const text = value.trim();
      if (!text.includes('@')) return tr('An e-mail address needs an @ sign, for example name@example.com.');
      if (!EMAIL_SHAPE.test(text) || text.includes('..') || text.split('@')[0].length > 64) return tr('Enter a valid e-mail address, for example name@example.com.');
      return '';
    },
  },
  // Iqama number: ten digits that start with 2.
  iqama: {
    maxLength: 10,
    sanitize: (value) => value.replace(/\D/g, ''),
    blockedMessage: tr('Only digits (0-9) are allowed.'),
    hint: tr('Ten digits, starting with 2.'),
    inputMode: 'numeric',
    validate: (value) => (/^2\d{9}$/.test(value) ? '' : tr('The Iqama number must be 10 digits and start with 2.')),
  },
  // One-time code of an authenticator app or of an email: six digits.
  otpCode: {
    maxLength: 6,
    sanitize: (value) => value.replace(/\D/g, ''),
    blockedMessage: tr('Only digits (0-9) are allowed.'),
    inputMode: 'numeric',
    validate: (value) => (/^\d{6}$/.test(value) ? '' : tr('Enter the 6-digit code.')),
  },
  // Referral code of a member: letters and digits only, shown in upper case; the field is optional, so an empty value is valid.
  referralCode: {
    maxLength: 12,
    sanitize: (value) => keepAllowed(value.toUpperCase(), /[A-Z0-9]/),
    blockedMessage: tr('Only letters and numbers are allowed.'),
    hint: tr('Use 4 to 12 letters or numbers, exactly as it was shared with you.'),
    validate: (value) => (value.trim() === '' || /^[A-Za-z0-9]{4,12}$/.test(value.trim()) ? '' : tr('Enter the referral code as it was shared with you.')),
  },
  // Code asked at sign-in: a six-digit code, or a backup code made of two groups of four letters or digits with an optional hyphen.
  verificationCode: {
    maxLength: 9,
    sanitize: (value) => keepFirstHyphen(keepAllowed(value.toLowerCase(), /[a-z0-9-]/)),
    blockedMessage: tr('Only letters, numbers and a hyphen are allowed.'),
    validate: (value) => (/^\d{6}$/.test(value) || /^[a-z0-9]{4}-?[a-z0-9]{4}$/.test(value) ? '' : tr('Enter a 6-digit code or a backup code.')),
  },
  // Value that is made of digits only and keeps its leading zeros, such as a building number or a postal code; the owner of the field sets the exact length.
  digits: {
    maxLength: 15,
    sanitize: (value) => value.replace(/\D/g, ''),
    blockedMessage: tr('Only digits (0-9) are allowed.'),
    inputMode: 'numeric',
  },
  // VAT number of a company: fifteen digits that start and end with 3; the field is optional where it is not required, so an empty value is valid.
  vatNumber: {
    maxLength: 15,
    sanitize: (value) => value.replace(/\D/g, ''),
    blockedMessage: tr('Only digits (0-9) are allowed.'),
    hint: tr('Fifteen digits that start and end with 3.'),
    inputMode: 'numeric',
    validate: (value) => (value.trim() === '' || /^3\d{13}3$/.test(value.trim()) ? '' : tr('VAT number must be 15 digits and start and end with 3.')),
  },
  // Whole number made of digits only.
  integer: {
    maxLength: 9,
    sanitize: (value, rule) => tidyNumber(value, { decimals: 0, maxLength: rule.maxLength }),
    blockedMessage: tr('Only digits (0-9) are allowed.'),
    inputMode: 'numeric',
    numeric: true,
  },
  // Number with decimals, such as a weight or a percentage.
  decimal: {
    maxLength: 8,
    decimals: 2,
    sanitize: (value, rule) => tidyNumber(value, { decimals: rule.decimals, maxLength: rule.maxLength }),
    blockedMessage: tr('Only digits and one decimal point are allowed.'),
    inputMode: 'decimal',
    numeric: true,
  },
  // Amount of money with at most two decimals.
  money: {
    maxLength: 10,
    decimals: 2,
    sanitize: (value, rule) => tidyNumber(value, { decimals: 2, maxLength: rule.maxLength }),
    blockedMessage: tr('Only digits and a decimal point with up to 2 decimals are allowed.'),
    inputMode: 'decimal',
    numeric: true,
  },
  // Short code such as a promo code, a SKU or a plan code.
  code: {
    maxLength: 30,
    sanitize: (value, rule) => {
      const kept = keepAllowed(value, /[A-Za-z0-9_-]/);
      return rule.uppercase ? kept.toUpperCase() : kept;
    },
    blockedMessage: tr('Only letters, numbers, hyphens and underscores are allowed.'),
    validate: (value) => (/^[A-Za-z0-9_-]{2,}$/.test(value) ? '' : tr('Enter at least 2 characters (letters, numbers, hyphens or underscores).')),
  },
  // Tag printed on a machine, such as SG-MCH-0B1022.
  tag: {
    maxLength: 20,
    sanitize: (value) => keepAllowed(value.replace(/\s/g, ''), /[A-Za-z0-9-]/),
    blockedMessage: tr('Only letters, numbers and hyphens are allowed in a machine tag.'),
    hint: tr('Use the tag printed on the machine, for example SG-MCH-0B1022.'),
  },
  // Lower-case address segment of a page.
  slug: {
    maxLength: 60,
    sanitize: (value) => keepAllowed(value.toLowerCase(), /[a-z0-9-]/),
    blockedMessage: tr('Only lower-case letters, numbers and hyphens are allowed.'),
    hint: tr('Lower-case letters and numbers, separated by single hyphens.'),
    validate: (value) => (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? '' : tr('Use lower-case letters and numbers separated by single hyphens.')),
  },
  // Password that is being created or changed.
  newPassword: {
    maxLength: 64,
    sanitize: (value) => value.replace(CONTROL_CHARACTERS, '').replace(/\s/g, ''),
    blockedMessage: tr('A password cannot contain spaces.'),
    hint: tr('At least 8 characters, with at least one letter and one number.'),
    validate: (value) => {
      if (value.length < 8) return tr('Use at least 8 characters.');
      if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return tr('Use at least one letter and one number.');
      return '';
    },
  },
  // Password that is only being typed to sign in; its strength was checked when it was created.
  password: {
    maxLength: 128,
    sanitize: (value) => value.replace(CONTROL_CHARACTERS, ''),
    blockedMessage: tr('This character is not allowed here.'),
  },
  // Search box.
  search: {
    maxLength: 100,
    sanitize: (value) => tidyText(value),
    blockedMessage: tr('This character is not allowed here.'),
  },
  // Multi-line text such as a description or a note; the counter shows how much room is left.
  multiline: {
    maxLength: 500,
    counter: true,
    sanitize: (value) => tidyText(value, { multiline: true }),
    blockedMessage: tr('This character is not allowed here.'),
  },
  // Calendar date typed or picked in ISO form (YYYY-MM-DD); "min" and "max" are optional ISO dates that bound the range, and "minMessage" and "maxMessage" word the matching errors.
  date: {
    sanitize: (value) => value.replace(CONTROL_CHARACTERS, ''),
    blockedMessage: tr('Enter a valid date.'),
    requiredMessage: tr('Choose a date.'),
    validate: (value, rule) => {
      // The date must exist on the calendar, not only look like one.
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
      const exists = date && date.getFullYear() === Number(match[1]) && date.getMonth() === Number(match[2]) - 1 && date.getDate() === Number(match[3]);
      if (!exists) return tr('Enter a valid date.');
      if (rule?.min && value < rule.min) return rule.minMessage ?? tr(`Choose a date on or after ${rule.min}.`);
      if (rule?.max && value > rule.max) return rule.maxMessage ?? tr(`Choose a date on or before ${rule.max}.`);
      return '';
    },
  },
  // Time of day in 24-hour form (HH:MM).
  time: {
    sanitize: (value) => value.replace(CONTROL_CHARACTERS, ''),
    blockedMessage: tr('Enter a valid time.'),
    requiredMessage: tr('Choose a time.'),
    validate: (value) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(value) ? '' : tr('Enter a valid time.')),
  },
  // Value picked from a list of options; it only needs to be chosen.
  choice: {
    sanitize: (value) => value,
    blockedMessage: tr('Choose one of the options.'),
    requiredMessage: tr('Choose an option.'),
  },
  // Address of a web page.
  url: {
    maxLength: 2048,
    sanitize: (value) => value.replace(/\s/g, '').replace(CONTROL_CHARACTERS, ''),
    blockedMessage: tr('A web address cannot contain spaces.'),
    hint: 'Start with https://, for example https://example.com/video.',
    validate: (value) => {
      try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:' ? '' : 'The web address must start with http:// or https://.';
      } catch {
        return 'Enter a valid web address, for example https://example.com.';
      }
    },
  },
};

// Turn a rule name or a rule object ({ kind, maxLength, min, max, decimals, uppercase, required }) into the complete rule; an unknown rule gives null.
export function resolveRule(rule) {
  // A plain name stands for the kind with its defaults.
  const options = typeof rule === 'string' ? { kind: rule } : rule;
  if (!options?.kind) return null;
  const base = RULE_KINDS[options.kind];
  if (!base) return null;
  return { ...base, ...options };
}

// Clean a typed or pasted value so it only holds what the rule accepts, and cut it to the maximum length.
export function sanitizeInput(value, rule) {
  const resolved = typeof rule?.sanitize === 'function' ? rule : resolveRule(rule);
  const text = typeof value === 'string' ? value : String(value ?? '');
  if (!resolved) return text;
  const cleaned = resolved.sanitize(text, resolved);
  return resolved.maxLength ? cleaned.slice(0, resolved.maxLength) : cleaned;
}

// Explain why characters were removed: either the value reached the maximum length or it held characters that the rule does not accept.
export function describeBlocked(raw, rule) {
  const resolved = typeof rule?.sanitize === 'function' ? rule : resolveRule(rule);
  if (!resolved) return '';
  // Clean without the length limit to find out whether the length was the only reason.
  const withoutLimit = resolved.sanitize(raw, { ...resolved, maxLength: undefined });
  if (resolved.maxLength && withoutLimit.length > resolved.maxLength) return tr(`You can enter at most ${resolved.maxLength} characters here.`);
  return resolved.blockedMessage;
}

// Check a value against the rule and return a sentence that tells what is wrong, or an empty text when the value is valid.
export function checkField(value, rule, { required = false } = {}) {
  const resolved = typeof rule?.sanitize === 'function' ? rule : resolveRule(rule);
  const text = typeof value === 'string' ? value : String(value ?? '');
  // An empty value is only an error when the field is required; the kind may word the request in its own way.
  if (text.trim() === '') return required ? resolved?.requiredMessage ?? tr('This field is required.') : '';
  if (!resolved) return '';
  // Numbers: a readable number inside the allowed range.
  if (resolved.numeric) {
    const number = Number(text);
    if (!Number.isFinite(number) || text === '.' || text.endsWith('.')) return tr('Enter a valid number.');
    if (resolved.min !== undefined && number < resolved.min) return resolved.max !== undefined ? tr(`Enter a value between ${resolved.min} and ${resolved.max}.`) : tr(`The value must be at least ${resolved.min}.`);
    if (resolved.max !== undefined && number > resolved.max) return resolved.min !== undefined ? tr(`Enter a value between ${resolved.min} and ${resolved.max}.`) : tr(`The value must be at most ${resolved.max}.`);
    return '';
  }
  // Text kinds: the own check of the kind, then the minimum length of the field.
  const message = resolved.validate ? resolved.validate(text, resolved) : '';
  if (message) return message;
  if (resolved.minLength && text.trim().length < resolved.minLength) return tr(`Enter at least ${resolved.minLength} characters.`);
  return '';
}

// Short instruction that tells the person what a valid value looks like; an empty text when the rule has none.
export function getRuleHint(rule) {
  const resolved = typeof rule?.sanitize === 'function' ? rule : resolveRule(rule);
  return resolved?.hint ?? '';
}

// Attributes that every control of a rule receives: the input mode for mobile keyboards and no auto-correction for codes and numbers.
export function getRuleAttributes(rule) {
  const resolved = typeof rule?.sanitize === 'function' ? rule : resolveRule(rule);
  if (!resolved) return {};
  return {
    ...(resolved.inputMode ? { inputMode: resolved.inputMode } : {}),
    ...(resolved.numeric || resolved.kind === 'code' || resolved.kind === 'iqama' || resolved.kind === 'digits' || resolved.kind === 'vatNumber' ? { autoComplete: 'off' } : {}),
  };
}
