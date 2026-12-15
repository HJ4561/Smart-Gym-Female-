// Import router helpers and icons.
import { Link, Navigate } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
// Import the SEO helper and the page pieces.
import Seo from '../../components/layout/Seo';
import BrandLogo from '../../components/layout/BrandLogo';
import Reveal from '../../components/ui/Reveal';
import ForgotPasswordForm from '../../components/member-login/ForgotPasswordForm';
// Import the session hook, texts, helpers and constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { memberLoginText } from '../../data/member/login';
import { getHomeRoute } from '../../utils/getHomeRoute';
import { ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// Forgot-password page: a centred card on the brand background, outside the dashboard shell, shared by members and staff.
export default function MemberForgotPasswordPage() {
  // Read the session; a signed-in visitor has no need for a reset link.
  const session = useAuthSession();

  // Signed-in visitors go straight to the home page of their role.
  if (session) return <Navigate to={getHomeRoute(session.user)} replace />;

  // Render the logo, the form card and the link back to the website.
  return (
    <>
      <Seo title={tr("Forgot Password")} description={tr("Request a link to choose a new SMARTGYM password.")} noindex />
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
          <Reveal from="down" distance={40} duration={0.6}>
            <BrandLogo />
          </Reveal>
          <Reveal from="up" distance={40} duration={0.6} delay={0.1} className="w-full rounded-3xl bg-white p-5 shadow-card">
            <ForgotPasswordForm />
          </Reveal>
          <Link to={ROUTES.HOME} className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-gold-dark">
            <MdArrowBack aria-hidden="true" className="size-3.5" />
            {memberLoginText.websiteLabel}
          </Link>
        </div>
      </main>
    </>
  );
}
