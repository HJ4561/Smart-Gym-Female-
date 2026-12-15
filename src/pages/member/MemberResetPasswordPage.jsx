// Import router helpers and icons.
import { Link, useSearchParams } from 'react-router-dom';
import { MdArrowBack } from 'react-icons/md';
// Import the SEO helper and the page pieces.
import Seo from '../../components/layout/Seo';
import BrandLogo from '../../components/layout/BrandLogo';
import Reveal from '../../components/ui/Reveal';
import ResetPasswordForm from '../../components/member-login/ResetPasswordForm';
// Import texts and constants.
import { memberLoginText } from '../../data/member/login';
import { ROUTES } from '../../constants/routes';
import { t as tr } from '../../i18n/translate';

// Reset-password page opened from the emailed link: a centred card on the brand background, outside the dashboard shell.
// It reads the identifier and the token from the query string and does not redirect signed-in visitors.
export default function MemberResetPasswordPage() {
  // Read the link data.
  const [params] = useSearchParams();
  const uid = params.get('uid') ?? '';
  const token = params.get('token') ?? '';

  // Render the logo, the form card and the link back to the website.
  return (
    <>
      <Seo title={tr("Reset Password")} description={tr("Choose a new SMARTGYM password.")} noindex />
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <div className="flex w-full max-w-sm flex-col items-center gap-4">
          <Reveal from="down" distance={40} duration={0.6}>
            <BrandLogo />
          </Reveal>
          <Reveal from="up" distance={40} duration={0.6} delay={0.1} className="w-full rounded-3xl bg-white p-5 shadow-card">
            <ResetPasswordForm uid={uid} token={token} />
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
