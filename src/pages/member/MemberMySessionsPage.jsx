// Import React helpers.
import { useState } from "react";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import Reveal from "../../components/ui/Reveal";
import { MemberPageTitle } from "../../components/member-shared/MemberPageHeader";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the page sections.
import SessionTabs, {
  SESSIONS_PANEL_ID,
} from "../../components/member-my-sessions/SessionTabs";
import MySessionCard from "../../components/member-my-sessions/MySessionCard";
// Import hooks, texts and constants.
import { useTrainerSessions } from "../../hooks/useTrainerSessions";
import { mySessionsText } from "../../data/member/mySessions";
import { MEMBER_ROUTES } from "../../constants/routes";

// My sessions page: loads every coaching session of the member and shows the upcoming ones and the history in two tabs.
export default function MemberMySessionsPage() {
  // Tab that is open.
  const [tab, setTab] = useState("upcoming");
  // Load the sessions; the history keeps every past session.
  const sessions = useTrainerSessions({ historyLimit: Infinity });
  const { header, empty, loadingLabel, errorMessage } = mySessionsText;
  const EyebrowIcon = header.eyebrowIcon;
  const EmptyIcon = empty.icon;
  // The loading and error states apply only while there is no list to show; a reload after a cancellation keeps the list visible.
  const hasSessions =
    sessions.upcoming.length > 0 || sessions.history.length > 0;
  const list = tab === "upcoming" ? sessions.upcoming : sessions.history;

  // Render the heading, the tabs and the list of the open tab.
  return (
    <>
      <Seo title={header.title} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <header className="flex min-w-0 flex-col gap-1">
          <Reveal
            as="p"
            from="left"
            distance={40}
            duration={0.6}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark"
          >
            <EyebrowIcon aria-hidden="true" className="size-3.5" />
            {header.eyebrow}
          </Reveal>
          <MemberPageTitle
            title={header.title}
            highlight={header.highlight}
            description={header.description}
          />
        </header>

        <AsyncState
          loading={sessions.loading && !hasSessions}
          error={hasSessions ? null : sessions.error}
          onRetry={sessions.reload}
          loadingLabel={loadingLabel}
          errorMessage={errorMessage}
        >
          <div className="flex min-w-0 flex-col gap-3">
            <div className="max-w-full overflow-x-auto">
              <SessionTabs
                tab={tab}
                onChange={setTab}
                upcomingCount={sessions.upcoming.length}
                historyCount={sessions.history.length}
              />
            </div>
            <div
              id={SESSIONS_PANEL_ID}
              role="tabpanel"
              aria-labelledby={`my-sessions-tab-${tab}`}
              aria-live="polite"
            >
              {list.length === 0 ? (
                <PanelCard className="flex flex-col items-center gap-2 py-8 text-center">
                  <span
                    aria-hidden="true"
                    className="grid size-11 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark"
                  >
                    <EmptyIcon />
                  </span>
                  <h2 className="text-sm font-extrabold">
                    {tab === "upcoming"
                      ? empty.upcomingTitle
                      : empty.historyTitle}
                  </h2>
                  <p className="max-w-64 text-[11px] leading-relaxed text-muted sm:text-xs">
                    {tab === "upcoming"
                      ? empty.upcomingText
                      : empty.historyText}
                  </p>
                  {tab === "upcoming" && (
                    <Button
                      to={MEMBER_ROUTES.TRAINERS}
                      size="sm"
                      className="mt-1"
                    >
                      {empty.upcomingAction}
                    </Button>
                  )}
                </PanelCard>
              ) : (
                <ul className="grid gap-2.5 min-[720px]:grid-cols-2">
                  {list.map((session, index) => (
                    <Reveal
                      key={session.id}
                      as="li"
                      from="up"
                      distance={30}
                      duration={0.5}
                      delay={(index % 2) * 0.08}
                      className="flex min-w-0 [&>*]:w-full"
                    >
                      <MySessionCard
                        session={session}
                        readOnly={tab === "history"}
                        onCancel={sessions.cancel}
                        cancelling={sessions.cancellingId === session.id}
                        error={
                          sessions.cancelError?.id === session.id
                            ? sessions.cancelError.message
                            : ""
                        }
                      />
                    </Reveal>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </AsyncState>
      </div>
    </>
  );
}
