// Import router helpers and icons.
import { Link, Navigate, useLocation } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
// Import the SEO helper and the page pieces.
import Seo from '../../components/layout/Seo';
import BrandLogo from '../../components/layout/BrandLogo';
import Reveal from '../../components/ui/Reveal';
import MemberLoginForm from '../../components/member-login/MemberLoginForm';
// Import the session hook, texts and constants.
import { useAuthSession } from '../../hooks/useAuthSession';
import { memberLoginText } from '../../data/member/login';
import { resolvePostLoginRoute } from '../../utils/getHomeRoute';
import { ROUTES } from '../../constants/routes';
import LangSwitch from '../../components/ui/LangSwitch';
import { t as tr } from '../../i18n/translate';

// Shared sign-in page for members, coaches and administrators: a centred card on the brand background, outside the dashboard shell.
export default function MemberLoginPage() {
  // Read the session and the page the user originally asked for.
  const session = useAuthSession();
  const location = useLocation();
  const requestedPath = location.state?.from;

  // Users who are already signed in go straight to the home page of their role, or to the page they asked for.
  if (session) return <Navigate to={resolvePostLoginRoute(session.user, requestedPath)} replace />;

  // Render the logo, the form card and the link back to the website.
  return (
    <>
      <Seo title={tr("Login")} description={tr("Sign in to your SMARTGYM account.")} noindex />
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
          <LangSwitch />
          <Reveal from="down" distance={40} duration={0.6}>
            <BrandLogo />
          </Reveal>
          <Reveal from="up" distance={40} duration={0.6} delay={0.1} className="w-full rounded-3xl bg-white p-5 shadow-card">
            <MemberLoginForm redirectTo={requestedPath} />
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
