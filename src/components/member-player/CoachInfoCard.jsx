// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import MemberAvatar from "../member-shared/MemberAvatar";
// Import the texts.
import { playerText } from "../../data/member/player";

// Card about the coach of the course: portrait, name, role, the category of the course, the short bio and the credentials with the years of experience.
// Every optional part is left out when the backend sends nothing for it, and the whole card is left out when the course has no coach name.
export default function CoachInfoCard({ course }) {
  // Read the texts and icons of the card.
  const {
    verifiedIcon: VerifiedIcon,
    categoryLabel,
    credentialsLabel,
    credentialsIcon: CredentialsIcon,
    yearsSuffix,
    yearsLabel,
  } = playerText.coach;
  const {
    coachName,
    coachRole,
    coachImage,
    coachBio,
    coachCredentials,
    coachYears,
    coachVerified,
    category,
  } = course;
  // The credentials strip is shown when there are credentials or years of experience.
  const hasCredentials = coachCredentials !== "" || coachYears > 0;

  // Without a coach name there is nothing to introduce.
  if (!coachName) return null;

  // Render the heading row, the bio and the credentials strip.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <MemberAvatar
              name={coachName}
              photoUrl={coachImage}
              className="size-10 text-xs ring-1 ring-offset-1"
            />
            <p className="min-w-0 leading-tight">
              <span className="inline-flex items-center gap-1 text-sm font-extrabold sm:text-base">
                {coachName}
                {coachVerified && (
                  <VerifiedIcon
                    aria-hidden="true"
                    className="size-4 text-gold"
                  />
                )}
              </span>
              {coachRole && (
                <span className="block text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                  {coachRole}
                </span>
              )}
            </p>
          </div>
          {category && (
            <p className="rounded-lg bg-alabaster px-2.5 py-1.5 text-[11px] text-muted">
              <span className="font-bold uppercase tracking-wider">
                {categoryLabel}:
              </span>{" "}
              <span className="font-extrabold text-charcoal">{category}</span>
            </p>
          )}
        </div>
        {coachBio && (
          <p className="text-[11px] leading-relaxed text-muted sm:text-xs">
            {coachBio}
          </p>
        )}
        {hasCredentials && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-alabaster p-3">
            {coachCredentials !== "" && (
              <p className="flex min-w-0 items-center gap-1.5 text-[11px] sm:text-xs">
                <CredentialsIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-gold-dark"
                />
                <span className="font-bold uppercase tracking-wider text-muted">
                  {credentialsLabel}:
                </span>
                <span className="font-semibold">{coachCredentials}</span>
              </p>
            )}
            {coachYears > 0 && (
              <p
                className="ml-auto text-sm font-extrabold text-gold-dark"
                title={yearsLabel}
              >
                {coachYears}+ {yearsSuffix}
              </p>
            )}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
