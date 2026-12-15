// Import shared pieces.
import { formatDate } from '../../utils/formatDate';
// Import texts.
import { twoFactorText } from '../../data/member/twoFactor';

// Shared look of the small pill buttons of the list.
const buttonClass = 'rounded-full bg-alabaster px-2.5 py-1 text-[10.5px] font-semibold transition-colors hover:bg-gold-soft disabled:cursor-not-allowed disabled:opacity-50';

// Show a date or a date with a time as a short readable date; anything that is not a date gives a dash.
function showDay(value, fallback) {
  const day = typeof value === 'string' ? value.slice(0, 10) : '';
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? formatDate(day) : fallback;
}

// List of the trusted browsers with the dates of each one, a "Forget" button per browser and a "Forget all" button.
// "devices" is the list of the status, "busy" blocks the buttons while a request runs and "error" is the refusal sentence of the last request.
export default function TrustedDevicesList({ devices, busy, error, onForget, onForgetAll }) {
  // Read the texts of the list.
  const { title, forgetLabel, forgetAllLabel, unnamedLabel, addedLabel, lastUsedLabel, expiresLabel, neverLabel } = twoFactorText.panel.trusted;

  // Render the heading with "Forget all" and one row per browser.
  return (
    <section aria-label={title} className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-extrabold uppercase tracking-wide">{title}</h3>
        <button type="button" disabled={busy} onClick={onForgetAll} className={buttonClass}>
          {forgetAllLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-red-700">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-1.5">
        {devices.map((device) => (
          <li key={device.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-alabaster p-2.5">
            <div className="min-w-0 text-[10.5px]">
              <p className="truncate text-xs font-bold">{device.label || unnamedLabel}</p>
              <p className="text-muted">
                {addedLabel} {showDay(device.createdAt, neverLabel)} · {lastUsedLabel} {showDay(device.lastUsedAt, neverLabel)} · {expiresLabel} {showDay(device.expiresAt, neverLabel)}
              </p>
            </div>
            <button type="button" disabled={busy} onClick={() => onForget(device.id)} aria-label={`${forgetLabel} ${device.label || unnamedLabel}`} className={buttonClass}>
              {forgetLabel}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
