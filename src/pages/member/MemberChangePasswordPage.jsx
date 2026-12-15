// Import router helpers and icons.
import { Link, Navigate } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
// Import the SEO helper and the page pieces.
import Seo from '../../components/layout/Seo';
import BrandLogo from '../../components/layout/BrandLogo';
import Reveal from '../../components/ui/Reveal';
import ChangePasswordForm from '../../components/member-login/ChangePasswordForm';
// Import the session hook, texts and constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { changePasswordText } from '../../data/member/changePassword';
import { getHomeRoute } from '../../utils/getHomeRoute';
import { ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// Change-password page: a centred card on the brand background, outside the dashboard shell.
export default function MemberChangePasswordPage() {
  // Read the session to know whether the change is forced.
  const session = useAuthSession();

  // Visitors without a session have nothing to change and go to the sign-in page.
  if (!session) return <Navigate to={ROUTES.LOGIN} replace />;

  // Render the logo, the form card and the link back to the website.
  return (
    <>
      <Seo title={tr("Change Password")} description={tr("Choose a new password for your SMARTGYM account.")} noindex />
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
          <Reveal from="down" distance={40} duration={0.6}>
            <BrandLogo />
          </Reveal>
          <Reveal from="up" distance={40} duration={0.6} delay={0.1} className="w-full rounded-3xl bg-white p-5 shadow-card">
            <ChangePasswordForm forced={Boolean(session.user.must_change_password)} />
          </Reveal>
          {!session.user.must_change_password && (
            <Link to={getHomeRoute(session.user)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-gold-dark">
              <MdArrowBack aria-hidden="true" className="size-3.5" />
              {changePasswordText.portalLabel}
            </Link>
          )}
          <Link to={ROUTES.HOME} className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-gold-dark">
            <MdArrowBack aria-hidden="true" className="size-3.5" />
            {changePasswordText.websiteLabel}
          </Link>
        </div>
      </main>
    </>
  );
}
