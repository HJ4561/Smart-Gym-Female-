import { t as tr } from '../i18n/translate';
// Largest monthly or yearly price and limits of the plan form.
const MAX_PRICE = 99999;
const MAX_FEATURES = 8;
const MAX_FEATURE_LENGTH = 90;
const MAX_NAME_LENGTH = 100;
const MAX_DESCRIPTION_LENGTH = 400;
const MAX_SESSION_LIMIT = 1440;
// Machine guide video levels that a plan can include.
const VIDEO_ACCESS_VALUES = ['basic', 'advanced', 'premium'];
// Rule of the plan code: two to thirty lower case letters, digits or hyphens.
const CODE_PATTERN = /^[a-z0-9-]{2,30}$/;

// Build a failed check: the message and the form field it belongs to.
const fail = (field, error) => ({ field, error });

// Turn the text typed in the plan form into numbers and a list of features, and validate it.
// "draft" holds the display name, the description, both prices, the session limit and the features as one text with a feature on every line.
// Returns { error, field } with a short message when the input is not valid, otherwise the cleaned values.
export function parsePlanDraft(draft) {
  const displayName = draft.displayName.trim();
  if (!displayName) return fail('displayName', tr('Enter a display name.'));
  if (displayName.length > MAX_NAME_LENGTH) return fail('displayName', tr(`Keep the display name under ${MAX_NAME_LENGTH} characters.`));
  const description = draft.description.trim();
  if (description.length > MAX_DESCRIPTION_LENGTH) return fail('description', tr(`Keep the description under ${MAX_DESCRIPTION_LENGTH} characters.`));
  const monthly = Number(draft.monthly);
  const yearly = Number(draft.yearly);
  if (draft.monthly === '' || !Number.isFinite(monthly) || monthly <= 0 || monthly > MAX_PRICE) return fail('monthly', tr(`Enter a monthly price between 1 and ${MAX_PRICE}.`));
  if (draft.yearly === '' || !Number.isFinite(yearly) || yearly <= 0 || yearly > MAX_PRICE) return fail('yearly', tr(`Enter a yearly price between 1 and ${MAX_PRICE}.`));
  if (yearly > monthly * 12) return fail('yearly', tr('The yearly price cannot be higher than twelve monthly payments.'));
  // The session limit is optional; an empty field clears it.
  const limitText = String(draft.sessionLimit ?? '').trim();
  const limit = Number(limitText);
  if (limitText !== '' && (!Number.isInteger(limit) || limit < 1 || limit > MAX_SESSION_LIMIT)) return fail('sessionLimit', tr(`Enter a whole number of minutes from 1 to ${MAX_SESSION_LIMIT}, or leave the field empty.`));
  // The video level is one of the three known levels; a draft without a level keeps the free level.
  const videoAccess = draft.videoAccess ?? 'basic';
  if (!VIDEO_ACCESS_VALUES.includes(videoAccess)) return fail('videoAccess', tr('Choose which machine guide videos the plan includes.'));
  const features = draft.features
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (features.length === 0) return fail('features', tr('Add at least one feature.'));
  if (features.length > MAX_FEATURES) return fail('features', tr(`Use at most ${MAX_FEATURES} features.`));
  if (features.some((feature) => feature.length > MAX_FEATURE_LENGTH)) return fail('features', tr(`Keep every feature under ${MAX_FEATURE_LENGTH} characters.`));
  return { displayName, description, monthly, yearly, sessionLimitMinutes: limitText === '' ? null : limit, videoAccess, features };
}

// Validate the form of a new plan: the checks of an existing plan plus the code and the visibility box.
export function parseNewPlanDraft(draft) {
  const code = draft.code.trim();
  if (!CODE_PATTERN.test(code)) return fail('code', tr('Use 2 to 30 lower case letters, digits or hyphens for the code.'));
  const parsed = parsePlanDraft(draft);
  if (parsed.error) return parsed;
  return { ...parsed, code, visible: Boolean(draft.visible) };
}

// Describe how many months a yearly price saves compared with twelve monthly payments, rounded to whole months; returns 0 when nothing is saved.
export function savedMonths(monthly, yearly) {
  if (monthly <= 0) return 0;
  return Math.max(0, Math.round((monthly * 12 - yearly) / monthly));
}
