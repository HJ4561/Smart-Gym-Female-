// Import React state.
import { useState } from 'react';
// Import the rules of the fields.
import { checkField, getRuleAttributes, getRuleHint, resolveRule, sanitizeInput } from '../utils/fieldRules';

// Keys that type characters a non-negative number never contains.
const BLOCKED_NUMBER_KEYS = ['e', 'E', '+', '-'];

// Guard of one form control: it removes characters the rule does not accept the moment they are typed or pasted, and it checks the value once the person leaves the control.
// "value" is the current text of a controlled control; an uncontrolled control passes undefined and receives its message from the form library instead.
export function useFieldGuard({ rule, maxLength, required = false, value }) {
  // A maximum length given by the field replaces the default maximum length of the rule.
  const ruleWithLimit = rule && maxLength ? { ...(typeof rule === 'string' ? { kind: rule } : rule), maxLength } : rule;
  // The complete rule, or null when the control has no rule.
  const resolved = resolveRule(ruleWithLimit);
  // The control counts as touched once the person has left it; from then on the value is checked after every edit.
  const [touched, setTouched] = useState(false);

  // Clean the typed text before the owner of the control reads it, then hand the event over.
  const handleChange = (event, forward) => {
    if (resolved) {
      const raw = event.target.value;
      const clean = sanitizeInput(raw, resolved);
      // Show only what the rule accepts.
      if (clean !== raw) event.target.value = clean;
    }
    if (forward) forward(event);
  };

  // Mark the control as touched when it is left, so its message appears.
  const handleBlur = (event, forward) => {
    setTouched(true);
    if (forward) forward(event);
  };

  // Stop keys that can never be part of a number before they reach the control.
  const handleKeyDown = (event, forward) => {
    if (resolved?.numeric && event.target.type === 'number' && BLOCKED_NUMBER_KEYS.includes(event.key)) event.preventDefault();
    if (forward) forward(event);
  };

  // Message of the value; it only exists for controlled controls that have a rule and were left at least once.
  const liveError = resolved && touched && typeof value === 'string' ? checkField(value, resolved, { required }) : '';
  // Counter text of multi-line rules.
  const counter = resolved?.counter && typeof value === 'string' ? `${value.length}/${resolved.maxLength}` : '';

  // Instruction of the rule that tells the person what a valid value looks like.
  const hint = getRuleHint(resolved);

  return { resolved, liveError, counter, hint, handleChange, handleBlur, handleKeyDown, attributes: getRuleAttributes(resolved) };
}
