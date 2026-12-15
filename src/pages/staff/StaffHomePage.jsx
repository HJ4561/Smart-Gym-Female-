// Import the SEO helper and shared pieces.
import Seo from '../../components/layout/Seo';
import BrandLogo from '../../components/layout/BrandLogo';
import Button from '../../components/ui/Button';
import PanelCard from '../../components/member-shared/PanelCard';
import LogoutConfirmDialog from '../../components/shared/LogoutConfirmDialog';
// Import hooks, texts and helpers.
import { useAuthSession } from '../../hooks/useAuthSession';
import { useLogoutConfirm } from '../../hooks/useLogoutConfirm';
import { staffHomeText } from '../../data/staff/home';

// Landing page of the staff area for the shop manager and the nutritionist: the name and the role of the signed-in person.
export default function StaffHomePage() {
  // Read the signed-in person and prepare the sign out.
  const user = useAuthSession()?.user ?? null;
  const { requestLogout, dialogProps } = useLogoutConfirm();
  // Read the texts of the page.
  const { greeting, roles, fallbackRole, signOut } = staffHomeText;
  const role = roles[user?.role] ?? fallbackRole;
  const RoleIcon = role.icon;
  const SignOutIcon = signOut.icon;
  const name = (user?.full_name || [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.email) ?? '';

  // Render the logo and the identity card.
  return (
    <>
      <Seo title={role.label} noindex />
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col gap-4 px-4 py-8">
        <BrandLogo />
        <PanelCard className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold-soft text-2xl text-gold-dark">
              <RoleIcon />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">{role.label}</p>
              <h1 className="truncate text-lg font-extrabold">{`${greeting}, ${name}`}</h1>
              <p className="text-xs text-muted">{role.description}</p>
            </div>
          </div>
        </PanelCard>
        <Button type="button" variant="soft" size="sm" onClick={requestLogout} icon={<SignOutIcon aria-hidden="true" className="size-4" />} className="self-start">
          {signOut.label}
        </Button>
      </main>
      <LogoutConfirmDialog {...dialogProps} />
    </>
  );
}
