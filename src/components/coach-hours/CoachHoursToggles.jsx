// Import shared pieces.
import PreferenceSwitch from '../member-notifications/PreferenceSwitch';
// Import texts.
import { coachHoursText } from '../../data/coach/hours';

// The two booking switches of the coach: accepting new clients and offering 1-on-1 sessions.
export default function CoachHoursToggles({ accepting, offers1on1, disabled, onAcceptingChange, onOffersChange }) {
  // Read the labels of the switches.
  const { label, accepting: acceptingLabel, acceptingHint, offers1on1: offersLabel, offers1on1Hint } = coachHoursText.toggles;

  // Render the two switches side by side on wide screens.
  return (
    <div role="group" aria-label={label} className="grid gap-2 sm:grid-cols-2">
      <PreferenceSwitch id="coach-accepting" label={acceptingLabel} description={acceptingHint} checked={accepting} disabled={disabled} onToggle={() => onAcceptingChange(!accepting)} />
      <PreferenceSwitch id="coach-offers-1on1" label={offersLabel} description={offers1on1Hint} checked={offers1on1} disabled={disabled} onToggle={() => onOffersChange(!offers1on1)} />
    </div>
  );
}
