// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import ConfirmStep from '../admin-shared/ConfirmStep';
import EntryHeader from './EntryHeader';
// Import texts and helpers.
import { adminSiteContentText } from '../../data/admin/siteContent';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { cn } from '../../utils/cn';

// Shared look of the field.
const fieldClass = 'w-full rounded-xl bg-alabaster px-3 py-2 text-xs font-semibold leading-relaxed focus:outline-none focus:ring-2 focus:ring-gold/40';

// One text of the website: its key and state on top, one English field below, the original text and the last change.
export default function TextEntry({ entry, content }) {
  // Read the texts of the field.
  const { valueLabel, maxSingleLine, originalPrefix, lastChanged, resetTextQuestion, resetConfirmLabel } = adminSiteContentText.entry;
  const value = content.valueOf(entry);
  const multiline = value.length > maxSingleLine || value.includes('\n');
  // Height of the tall field follows the length of the text, up to a limit.
  const rows = Math.min(8, Math.max(2, Math.ceil(value.length / 90)));
  const dirty = content.isDirty(entry);
  const moment = formatSessionMoment(entry.updatedAt);
  const asking = content.resetQuestion?.key === entry.key && content.resetQuestion.kind === 'text';
  const refusal = content.entryError?.key === entry.key ? content.entryError.message : '';

  // Render the card; a changed entry gets a gold outline.
  return (
    <PanelCard as="article" className={cn('flex flex-col gap-2 p-3 sm:p-3', dirty && 'ring-1 ring-gold')}>
      <EntryHeader entry={entry} content={content} />
      {asking && <ConfirmStep question={resetTextQuestion} confirmLabel={resetConfirmLabel} busy={content.busy} error={content.resetError} onConfirm={() => content.resetOne(entry)} onCancel={content.cancelReset} />}
      {multiline ? (
        <textarea value={value} maxLength={5000} rows={rows} onChange={(event) => content.setDraft(entry, event.target.value)} aria-label={`${valueLabel} ${entry.key}`} className={cn(fieldClass, 'resize-y')} />
      ) : (
        <input type="text" maxLength={5000} value={value} onChange={(event) => content.setDraft(entry, event.target.value)} aria-label={`${valueLabel} ${entry.key}`} className={cn(fieldClass, 'h-9')} />
      )}
      {refusal && (
        <p role="alert" className="text-[11px] font-medium text-red-600">
          {refusal}
        </p>
      )}
      {entry.customized && <p className="break-words text-[11px] text-muted">{`${originalPrefix} ${entry.original}`}</p>}
      {moment && <p className="text-[10px] text-muted">{lastChanged(moment, entry.updatedBy)}</p>}
    </PanelCard>
  );
}
