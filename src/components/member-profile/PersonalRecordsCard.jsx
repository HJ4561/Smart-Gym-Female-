// Import the router link.
import { Link } from 'react-router-dom';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts, helpers and constants.
import { profileText } from '../../data/member/profile';
import { formatDate } from '../../utils/formatDate';
import { formatKg } from '../../utils/formatKg';
import { MEMBER_ROUTES } from '../../constants/routes';

// Card with the best lift of the member for every exercise; the newest records are listed.
export default function PersonalRecordsCard({ records }) {
  // Read the texts and icons of the card.
  const { eyebrow, eyebrowIcon: EyebrowIcon, title, badgeSuffix, description, trophyIcon: TrophyIcon, footerIcon: FooterIcon, footerText, logLabel, estimatedPrefix, repsSuffix, unit, visibleCount, emptyMessage } = profileText.records;
  // Only the newest records fit the card.
  const visibleRecords = records.slice(0, visibleCount);

  // Render the heading, the records and the footer.
  return (
    <Reveal from="left" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
          <EyebrowIcon aria-hidden="true" className="size-4 text-gold-dark" />
        </div>
        <div className="-mt-1.5">
          <h2 className="flex items-center gap-2 text-base font-extrabold leading-tight sm:text-lg">
            {title}
            <StatusPill tone="neutral">
              {records.length} {badgeSuffix}
            </StatusPill>
          </h2>
          <p className="mt-0.5 text-[11px] text-muted">{description}</p>
        </div>

        {visibleRecords.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {visibleRecords.map((record) => (
              <li key={record.id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-2xl bg-alabaster p-2.5">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-gold-soft text-base text-gold-dark">
                  <TrophyIcon />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-extrabold">{record.exercise}</span>
                  <span className="block truncate text-[10px] text-muted">
                    {record.achievedOn && `${formatDate(record.achievedOn)} · `}
                    {record.reps} {repsSuffix}
                  </span>
                </span>
                <span className="text-base font-extrabold">
                  {formatKg(record.weightKg)} <span className="text-[10px] font-semibold text-muted">{unit}</span>
                </span>
                {record.estimatedOneRepMaxKg > 0 && (
                  <StatusPill tone="neutral" className="bg-white normal-case tracking-normal">
                    {estimatedPrefix} {formatKg(record.estimatedOneRepMaxKg)} {unit}
                  </StatusPill>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-alabaster p-4 text-center text-[11px] leading-relaxed text-muted">{emptyMessage}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <p className="flex items-center gap-1.5 text-muted">
            <FooterIcon aria-hidden="true" className="size-3.5 text-emerald-600" />
            {footerText}
          </p>
          <Link to={MEMBER_ROUTES.DASHBOARD} className="font-bold uppercase tracking-wider text-gold-deep hover:underline">
            {logLabel} →
          </Link>
        </div>
      </PanelCard>
    </Reveal>
  );
}
