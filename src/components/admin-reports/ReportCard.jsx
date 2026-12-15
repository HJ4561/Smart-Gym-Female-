// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
// Import texts and helpers.
import { adminReportsText } from '../../data/admin/reports';
import { formatSessionMoment } from '../../utils/formatSessionTime';

// Card of one report template: icon, format badge, name, description, the time of the last run and the download button.
export default function ReportCard({ template, preparing, disabled, index, onDownload }) {
  // Read the texts and icons of the card.
  const { lastRunPrefix, neverRun, lastRunIcon: ClockIcon, downloadLabel, preparingLabel, downloadIcon: DownloadIcon } = adminReportsText.card;
  // The icon is chosen from the key of the template; unknown keys use the document icon.
  const ReportIcon = adminReportsText.templateIcons[template.iconKey] ?? adminReportsText.fallbackTemplateIcon;

  // Render the card; it rises into place after the cards before it.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={(index % 3) * 0.06} className="h-full">
      <PanelCard as="article" className="flex h-full flex-col justify-between gap-3">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-gold-soft text-xl text-gold-dark">
              <ReportIcon />
            </span>
            <span className="rounded-md bg-alabaster px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-muted">{template.format}</span>
          </div>
          <h2 className="text-sm font-extrabold leading-tight sm:text-base">{template.title}</h2>
          <p className="text-[11px] leading-relaxed text-muted sm:text-xs">{template.description}</p>
        </div>
        <div className="flex flex-col gap-2">
          <p className="flex items-center gap-1.5 text-[10px] text-muted">
            <ClockIcon aria-hidden="true" className="size-3.5" />
            {template.lastGeneratedAt ? `${lastRunPrefix} ${formatSessionMoment(template.lastGeneratedAt)}` : neverRun}
          </p>
          <Button type="button" size="sm" disabled={disabled} onClick={() => onDownload(template.key)} icon={<DownloadIcon aria-hidden="true" className="size-4" />} className="w-full uppercase tracking-wide">
            {preparing ? preparingLabel : downloadLabel}
          </Button>
        </div>
      </PanelCard>
    </Reveal>
  );
}
