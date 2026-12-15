// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Reveal from "../../components/ui/Reveal";
import { MemberPageTitle } from "../../components/member-shared/MemberPageHeader";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the directory sections.
import TrainerStats from "../../components/member-trainers/TrainerStats";
import TrainerToolbar from "../../components/member-trainers/TrainerToolbar";
import TrainerCard from "../../components/member-trainers/TrainerCard";
import ConciergeBanner from "../../components/member-trainers/ConciergeBanner";
// Import hooks and texts.
import { useTrainers } from "../../hooks/useTrainers";
import { useMemberTrainerDirectory } from "../../hooks/useMemberTrainerDirectory";
import { trainersText } from "../../data/member/trainers";
import { t as tr } from '../../i18n/translate';

// Content of the page once the coaches are loaded; it owns the filters, the search and the sort order.
function TrainersContent({ trainers }) {
  // Own the filter chip, the search text, the specialty, the sort order and the visible coaches.
  const directory = useMemberTrainerDirectory(trainers);

  // Render the tiles, the toolbar, the grid and the concierge banner.
  return (
    <>
      <TrainerStats trainers={trainers} />
      <TrainerToolbar directory={directory} />
      <AsyncState
        loading={directory.loading}
        error={directory.error}
        onRetry={directory.reload}
        loadingLabel={trainersText.loadingLabel}
        errorMessage={trainersText.errorMessage}
      >
        {directory.visible.length === 0 ? (
          <PanelCard className="p-8 text-center text-[11px] text-muted sm:text-xs">
            {trainersText.emptyMessage}
          </PanelCard>
        ) : (
          <ul
            aria-live="polite"
            className="grid gap-2.5 min-[640px]:grid-cols-2 min-[1500px]:grid-cols-3"
          >
            {directory.visible.map((trainer, index) => (
              <Reveal
                key={trainer.id}
                as="li"
                from="up"
                distance={40}
                duration={0.6}
                delay={(index % 3) * 0.08}
                className="min-w-0 [&>*]:h-full"
              >
                <TrainerCard trainer={trainer} />
              </Reveal>
            ))}
          </ul>
        )}
      </AsyncState>
      <ConciergeBanner />
    </>
  );
}

// Trainers page: loads the coaches and assembles the sections only; the sessions of the member have their own page.
export default function MemberTrainersPage() {
  // Load the coaches.
  const { data, loading, error, reload } = useTrainers();
  const { header } = trainersText;
  const EyebrowIcon = header.eyebrowIcon;

  // Render the header, then the content.
  return (
    <>
      <Seo title={tr("Trainers")} noindex />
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
          loading={loading}
          error={error}
          onRetry={reload}
          loadingLabel={trainersText.loadingLabel}
          errorMessage={trainersText.errorMessage}
        >
          {data && <TrainersContent trainers={data} />}
        </AsyncState>
      </div>
    </>
  );
}
