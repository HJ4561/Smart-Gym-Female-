// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import SmartImage from "../ui/SmartImage";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import texts and helpers.
import { profileText } from "../../data/member/profile";
import { formatMonthYear } from "../../utils/formatMonthYear";
import { getInitials } from "../../utils/getInitials";

// One small tile on the right of the card: a label and a value.
function SummaryTile({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl border-l-[3px] border-gold bg-alabaster px-3 py-2 lg:min-w-36">
      <p className="text-[9px] font-bold uppercase leading-tight tracking-wider text-muted">
        {label}
      </p>
      <p className="mt-0.5 text-base font-extrabold leading-tight">{value}</p>
    </div>
  );
}

// Card at the top of the profile: avatar, name, plan, contact details, the membership time left, the visits, the profile edit button and the dossier export.
export default function ProfileSummaryCard({
  member,
  profile,
  onExport,
  onEdit,
  editOpen = false,
}) {
  // Read the texts and icons of the card.
  const {
    memberBadge,
    mailIcon: MailIcon,
    sinceIcon: SinceIcon,
    sincePrefix,
    workoutsLabel,
    recordsLabel,
    planPrefix,
    exportLabel,
    exportIcon: ExportIcon,
    editLabel,
    editIcon: EditIcon,
    timeLeftLabel,
    visitsLabel,
    noPlanValue,
    expiredValue,
    formatTimeLeft,
  } = profileText.summary;
  // The time left of the membership, or a short note when there is no plan or the plan has ended.
  const left = profile.membershipLeft;
  const timeLeftValue = !left
    ? noPlanValue
    : left.expired
      ? expiredValue
      : formatTimeLeft(left.months, left.days);
  // The visits are counted by the membership, so a member without a plan has none.
  const visitsValue = profile.visits ?? 0;

  // Render the member details on the left and the two action buttons on the right.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-4 border-t-4 border-gold lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          {/* Profile photo, or the first initial when the member has no photo. */}
          {member.photoUrl ? (
            <SmartImage
              src={member.photoUrl}
              alt={member.fullName}
              className="size-16 shrink-0 rounded-2xl sm:size-20"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gold text-3xl font-extrabold text-white sm:size-20"
            >
              {getInitials(member.fullName).slice(0, 1)}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="flex flex-wrap items-center gap-2 text-lg font-extrabold leading-tight sm:text-xl">
              {member.fullName}
              <StatusPill tone="dark">
                {profile.planLabel || memberBadge}
              </StatusPill>
            </h2>
            <p className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-muted">
              <MailIcon aria-hidden="true" className="size-3.5 shrink-0" />
              {member.email}
            </p>
            {profile.memberSince && (
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
                <SinceIcon aria-hidden="true" className="size-3.5 shrink-0" />
                {sincePrefix} {formatMonthYear(profile.memberSince)}
              </p>
            )}
            <p className="mt-1.5 text-[11px] font-bold text-gold-deep">
              {profile.workouts} {workoutsLabel}{" "}
              <span className="font-normal text-muted">·</span>{" "}
              {profile.personalRecords} {recordsLabel}
              {profile.planLabel && (
                <>
                  {" "}
                  <span className="font-normal text-muted">·</span>{" "}
                  <span className="font-normal text-muted">
                    {planPrefix} {profile.planLabel}
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* The two tiles sit above the buttons; the edit button opens the form panel under the card and the export button downloads the dossier. */}
        <div className="flex min-w-0 flex-col gap-2.5 lg:items-end">
          <div className="grid grid-cols-2 gap-2">
            <SummaryTile label={timeLeftLabel} value={timeLeftValue} />
            <SummaryTile label={visitsLabel} value={visitsValue} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="soft"
              aria-expanded={editOpen}
              onClick={onEdit}
              icon={<EditIcon aria-hidden="true" />}
            >
              {editLabel}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={onExport}
              icon={<ExportIcon aria-hidden="true" />}
            >
              {exportLabel}
            </Button>
          </div>
        </div>
      </PanelCard>
    </Reveal>
  );
}
