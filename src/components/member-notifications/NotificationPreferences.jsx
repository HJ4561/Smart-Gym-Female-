// Import shared pieces.
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import PreferenceSwitch from './PreferenceSwitch';
// Import texts.
import { notificationsText } from '../../data/member/notifications';

// Card with the five notification switches; it loads its own data, so a failure here never affects the feed.
export default function NotificationPreferences({ state }) {
  // Read the texts and the icon of the card.
  const { icon: Icon, title, description, loadingLabel, loadError, retryLabel, switches } = notificationsText.preferences;
  const { preferences, loading, error, reload, busyKey, saveError, toggle } = state;

  // Render the heading and then the loading state, the error state or the switches.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div>
          <h2 className="flex items-center gap-1.5 text-base font-extrabold sm:text-lg">
            <Icon aria-hidden="true" className="size-4 text-gold-dark" />
            {title}
          </h2>
          <p className="text-[11px] text-muted sm:text-xs">{description}</p>
        </div>

        {loading && (
          <p className="flex items-center gap-2 text-[11px] text-muted">
            <Spinner className="size-3.5 text-gold" />
            {loadingLabel}
          </p>
        )}

        {!loading && error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
            <span>{loadError}</span>
            <Button type="button" size="xs" variant="dark" onClick={reload}>
              {retryLabel}
            </Button>
          </div>
        )}

        {saveError && (
          <p role="alert" className="rounded-xl bg-red-50 p-2.5 text-[11px] font-semibold text-red-700">
            {saveError}
          </p>
        )}

        {preferences && (
          <div className="grid gap-2 sm:grid-cols-2">
            {switches.map((item) => (
              <PreferenceSwitch key={item.key} id={`preference-${item.key}`} label={item.label} description={item.description} checked={preferences[item.key]} disabled={busyKey !== null} onToggle={() => toggle(item.key)} />
            ))}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
