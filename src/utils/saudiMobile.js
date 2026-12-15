import { t as tr } from '../i18n/translate';
// Message shown when a phone number is not a Saudi mobile number.
export const SAUDI_MOBILE_MESSAGE = tr('Enter a Saudi mobile number, for example 05XXXXXXXX or +9665XXXXXXXX.');

// Check a Saudi mobile number: nine digits that start with 5, written with the local zero or the country code (966, +966 or 00966) in front, and with spaces or dashes allowed between the digits.
export function isSaudiMobile(value) {
  const compact = String(value ?? '').replace(/[\s-]/g, '');
  return /^(?:\+966|00966|966|0)?5\d{8}$/.test(compact);
}
