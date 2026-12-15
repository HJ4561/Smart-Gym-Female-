// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import SmartImage from '../ui/SmartImage';
import ConfirmStep from '../admin-shared/ConfirmStep';
import EntryHeader from './EntryHeader';
// Import texts and helpers.
import { adminSiteContentText } from '../../data/admin/siteContent';
import { cn } from '../../utils/cn';

// Shared look of the description field.
const fieldClass = 'h-9 w-full rounded-xl bg-alabaster px-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-gold/40';

// One image of the website: a preview, its description and a button that chooses a new file; nothing is sent before Save is pressed.
export default function ImageEntry({ entry, content }) {
  // Read the texts and the icon of the image card.
  const { imageLabel, altLabel, altMaxLength, replaceLabel, replaceIcon: ReplaceIcon, newImageNote, resetImageQuestion, resetConfirmLabel } = adminSiteContentText.entry;
  const draft = content.imageDraftOf(entry);
  const alt = draft ? draft.alt : entry.alt;
  const dirty = content.isDirty(entry);
  const asking = content.resetQuestion?.key === entry.key && content.resetQuestion.kind === 'image';
  const refusal = content.entryError?.key === entry.key ? content.entryError.message : '';

  // Use the chosen file as the draft of this image.
  const handleFile = (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    content.setImageFile(entry, file ?? null);
  };

  // Render the card with the preview on the left and the details on the right.
  return (
    <PanelCard as="article" className={cn('flex flex-col gap-2 p-3 sm:p-3', dirty && 'ring-1 ring-gold')}>
      <EntryHeader entry={entry} content={content} />
      {asking && <ConfirmStep question={resetImageQuestion} confirmLabel={resetConfirmLabel} busy={content.busy} error={content.resetError} onConfirm={() => content.resetOne(entry)} onCancel={content.cancelReset} />}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-alabaster sm:h-24 sm:w-40">
          {draft?.previewUrl ? <img src={draft.previewUrl} alt={`${imageLabel} ${entry.key}`} className="size-full object-cover" /> : <SmartImage src={entry.url} alt={`${imageLabel} ${entry.key}`} />}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <p className="break-words text-[11px] font-bold">{entry.label}</p>
          <input type="text" value={alt} maxLength={altMaxLength} onChange={(event) => content.setImageAlt(entry, event.target.value)} aria-label={`${altLabel} ${entry.key}`} placeholder={altLabel} className={fieldClass} />
          {draft?.file && <p className="text-[11px] text-muted">{newImageNote}</p>}
          <label className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-full bg-alabaster px-3.5 py-2 text-[11px] font-bold transition-colors focus-within:ring-2 focus-within:ring-gold/40 hover:bg-gold-soft">
            <ReplaceIcon aria-hidden="true" className="size-4 text-gold-dark" />
            {replaceLabel}
            <input type="file" accept="image/jpeg,image/png,image/webp" aria-label={`${replaceLabel}: ${entry.key}`} onChange={handleFile} className="sr-only" />
          </label>
          {refusal && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {refusal}
            </p>
          )}
        </div>
      </div>
    </PanelCard>
  );
}
