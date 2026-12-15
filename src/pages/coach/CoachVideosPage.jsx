// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FilterToolbar from '../../components/ui/FilterToolbar';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import Reveal from '../../components/ui/Reveal';
// Import the video sections, the hook and the texts.
import CoachVideoStats from '../../components/coach-videos/CoachVideoStats';
import CoachVideoCard from '../../components/coach-videos/CoachVideoCard';
import CoachVideoDrawer from '../../components/coach-videos/CoachVideoDrawer';
import { useCoachVideos } from '../../hooks/useCoachVideos';
import { coachVideosText } from '../../data/coach/videos';
import { t as tr } from '../../i18n/translate';

// Machine videos of the coach: the four tiles, the level tabs with the approval filter and the search, the cards and the add and edit panel.
export default function CoachVideosPage() {
  // Read the texts of the header, the tabs, the filters and the states.
  const { header, tabs, filters, search, card, loadingLabel, errorMessage, emptyMessage, emptyTabMessage, noMatchMessage } = coachVideosText;
  const videos = useCoachVideos();
  const { form } = videos;
  const emptyText = videos.filtering ? noMatchMessage : videos.everyCount === 0 ? emptyMessage : emptyTabMessage;

  // Render the header, the tiles, the toolbar, the notice, the cards and the panel.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Machine Videos")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-videos-title">
        <Button type="button" size="sm" onClick={videos.openAdd}>
          {header.addLabel}
        </Button>
      </MemberPageHeader>
      <AsyncState loading={videos.statsLoading} error={videos.statsError} onRetry={videos.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        <CoachVideoStats stats={videos.stats} />
        <FilterToolbar
          leading={<AdminTabs tabs={tabs.items} active={videos.tab} onChange={videos.setTab} label={tabs.label} />}
          filters={[{ id: 'approval', label: filters.approval.label, value: videos.approval, onChange: videos.setApproval, options: filters.approval.options }]}
          search={{ value: videos.query, onChange: videos.setQuery, placeholder: search.placeholder, label: search.label }}
        />
        <FormAlert status={videos.notice.status} message={videos.notice.message} />
        <Reveal from="up" distance={30} duration={0.6}>
          <PanelCard role="tabpanel" id={`${videos.tab}-panel`} aria-labelledby={`${videos.tab}-tab`} className="flex flex-col gap-3">
            <AsyncState loading={videos.loading} error={videos.error} onRetry={videos.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
              {videos.visible.length === 0 ? (
                <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{emptyText}</p>
              ) : (
                <ul aria-label={card.listLabel} className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {videos.visible.map((video) => (
                    <CoachVideoCard key={video.id} video={video} onEdit={videos.openEdit} />
                  ))}
                </ul>
              )}
            </AsyncState>
          </PanelCard>
        </Reveal>
      </AsyncState>
      {form && (
        <CoachVideoDrawer
          key={`${form.mode}-${form.video?.id ?? 'new'}`}
          mode={form.mode}
          video={form.video}
          busy={videos.busy}
          error={videos.formError}
          fieldErrors={videos.fieldErrors}
          danger={videos.danger}
          thumbnail={videos.thumbnail}
          onSubmit={videos.save}
          onCancel={videos.closeForm}
        />
      )}
    </div>
  );
}
