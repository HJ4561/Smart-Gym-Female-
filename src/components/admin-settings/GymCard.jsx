// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import SettingsCard, { SettingRow } from './SettingsCard';
// Import texts.
import { adminSettingsText } from '../../data/admin/settings';

// Gym settings: time zone, capacity of the floor, member portal links, upload storage and the database of the server.
export default function GymCard({ gym, server, storage }) {
  // Read the texts and icons of the card.
  const { eyebrow, title, icon, badge, rows, timezoneIcon: TimeIcon, capacityUnit, portalIcon: PortalIcon, durable, notDurable, debugOn } = adminSettingsText.gym;
  const { missing } = adminSettingsText;

  // Render the rows.
  return (
    <SettingsCard index={2} eyebrow={eyebrow} title={title} icon={icon} badge={badge}>
      <SettingRow label={rows.timezone}>
        <span className="inline-flex items-center gap-1">
          <TimeIcon aria-hidden="true" className="size-4 text-gold-dark" />
          {gym.timeZone}
        </span>
      </SettingRow>
      <SettingRow label={rows.capacity}>
        {gym.capacity.value === null ? (
          missing
        ) : (
          <>
            <span className="block text-base font-extrabold">
              {gym.capacity.value} {capacityUnit}
            </span>
            {gym.capacity.source && <span className="block text-[10px] font-normal text-muted">{gym.capacity.source}</span>}
          </>
        )}
      </SettingRow>
      <SettingRow label={rows.portal} stacked={gym.portalUrls.length > 1}>
        {gym.portalUrls.length === 0 ? (
          missing
        ) : (
          <ul className="flex flex-col items-end gap-0.5">
            {gym.portalUrls.map((url) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-gold-deep hover:underline">
                  {url}
                  <PortalIcon aria-hidden="true" className="size-3.5 shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </SettingRow>
      <SettingRow label={rows.uploads}>
        <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {storage.uploads}
          <StatusPill tone={storage.durable ? 'success' : 'warning'}>{storage.durable ? durable : notDurable}</StatusPill>
        </span>
      </SettingRow>
      <SettingRow label={rows.database}>
        <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
          {server.database}
          {server.debug && <StatusPill tone="warning">{debugOn}</StatusPill>}
        </span>
      </SettingRow>
    </SettingsCard>
  );
}
