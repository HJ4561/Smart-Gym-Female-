// Import shared pieces.
import Reveal from "../ui/Reveal";
import StatusPill from "../member-shared/StatusPill";
import StreakCard from "./StreakCard";
// Import the texts.
import { dashboardText } from "../../data/member/dashboard";

// Welcome block of the dashboard: a greeting on the left, and on the right the pass pill above the sync pill, both on the left side of the streak card.
// The sync pill is shown only while the live occupancy is available, and the intro summarises the totals of a member who has trained before.
export default function DashboardHeader({
  member,
  streak,
  facilityOnline,
  totals,
}) {
  // Read the texts and the pass icon.
  const {
    passPrefix,
    passIcon: PassIcon,
    syncedLabel,
    welcomePrefix,
    intro,
    introReturning,
  } = dashboardText.header;
  // The pill row is needed only when at least one of its pills can be shown.
  const hasPills = Boolean(member.passId) || facilityOnline;

  // Render the text on the left and the compact status items on the right.
  return (
    <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        {/* Greeting with the first name in gold. */}
        <Reveal
          as="h1"
          from="left"
          distance={40}
          duration={0.6}
          className="text-lg font-extrabold leading-tight tracking-tight sm:text-xl"
        >
          {welcomePrefix} <span className="text-gold">{member.firstName}</span>
          <span
            aria-hidden="true"
            className="ml-1 align-super text-xs text-gold"
          >
            ✦
          </span>
        </Reveal>
        <Reveal
          as="p"
          from="up"
          distance={24}
          duration={0.6}
          delay={0.1}
          className="max-w-full text-[11px] leading-snug text-muted sm:text-xs"
        >
          {totals.workouts > 0
            ? introReturning(totals.workouts, totals.tonnageAllTimeKg)
            : intro}
        </Reveal>
      </div>
      {/* Pills and the streak card slide in from the right. */}
      <Reveal
        from="right"
        distance={40}
        duration={0.6}
        delay={0.15}
        className="flex shrink-0 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5"
      >
        {hasPills && (
          <div className="flex flex-col items-start gap-1.5 sm:items-end">
            {/* The pass pill appears once the real pass id is known. */}
            {member.passId && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted shadow-card border border-gold/40">
                <PassIcon
                  aria-hidden="true"
                  className="size-3 text-gold-dark"
                />
                {passPrefix} {member.passId}
              </span>
            )}
            {/* The synchronisation pill appears only while the facility data has been loaded successfully. */}
            {facilityOnline && (
              <StatusPill
                tone="success"
                className="border border-emerald-300 bg-white shadow-card"
              >
                <span aria-hidden="true" className="relative flex size-1.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                {syncedLabel}
              </StatusPill>
            )}
          </div>
        )}
        <StreakCard streak={streak} />
      </Reveal>
    </header>
  );
}
