// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the settings sections.
import PaymentsCard from '../../components/admin-settings/PaymentsCard';
import EmailCard from '../../components/admin-settings/EmailCard';
import GymCard from '../../components/admin-settings/GymCard';
import AccountCard from '../../components/admin-settings/AccountCard';
import TwoFactorCard from '../../components/admin-settings/TwoFactorCard';
import SignInSecurityCard from '../../components/admin-settings/SignInSecurityCard';
import RolesMatrix from '../../components/admin-settings/RolesMatrix';
// Import hooks, the API call, helpers and texts.
import { useRefreshableResource } from '../../hooks/useRefreshableResource';
import { useSystemHealth } from '../../hooks/useSystemHealth';
import { getAdminSettings } from '../../api/adminSettings.api';
import { getEnvironment } from '../../utils/buildSettingsModel';
import { adminSettingsText } from '../../data/admin/settings';
import { t as tr } from '../../i18n/translate';

// Header of the page; the environment pill and the health button are only passed once the settings exist.
function SettingsHeader({ environment, health }) {
  // Read the texts and the icon of the header.
  const { header } = adminSettingsText;
  const { healthIcon: HealthIcon } = header;

  // Render the header with the environment and the health button when the settings are loaded.
  return (
    <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-settings-title">
      {environment && health && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold shadow-card">
            <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
            <span className="uppercase tracking-wide text-muted">{header.environmentLabel}</span>
            {environment.version ? `${environment.name} (${environment.version})` : environment.name}
          </p>
          <Button type="button" variant="light" size="sm" disabled={health.checking} onClick={health.check} icon={<HealthIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {health.checking ? header.checkingLabel : header.healthLabel}
          </Button>
        </div>
      )}
    </MemberPageHeader>
  );
}

// Header and content of the page once the settings are loaded; it owns the health check.
function SettingsLoaded({ data, refresh }) {
  // Get the state and actions of the health check.
  const health = useSystemHealth({ refresh });
  const { settings } = data;

  // Render the header, the six cards and the access matrix.
  return (
    <>
      <SettingsHeader environment={getEnvironment(settings, data.health)} health={health} />
      <FormAlert status={health.notice.status} message={health.notice.message} />
      <div className="grid gap-2.5 sm:gap-3 lg:grid-cols-2">
        <PaymentsCard payments={settings.payments} />
        <EmailCard email={settings.email} />
        <GymCard gym={settings.gym} server={settings.server} storage={settings.storage} />
        <AccountCard me={settings.me} />
        <TwoFactorCard />
        <SignInSecurityCard security={settings.security} onSaved={refresh} />
      </div>
      <RolesMatrix access={settings.access} />
    </>
  );
}

// System settings: how payments, email, the gym and the account are configured, and who may do what.
export default function AdminSettingsPage() {
  // Read the texts of the states.
  const { loadingLabel, errorMessage } = adminSettingsText;
  // Load the settings; a healthy check reloads them quietly.
  const { data, loading, error, reload, refresh } = useRefreshableResource(getAdminSettings);

  // Render a plain header while loading, and the full page once the data is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Settings")} noindex />
      {!data && <SettingsHeader />}
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && <SettingsLoaded data={data} refresh={refresh} />}
      </AsyncState>
    </div>
  );
}
