// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
// Import texts.
import { adminSiteContentText } from '../../data/admin/siteContent';

// Top line of an entry: its key with a copy button, the page it belongs to, its state and the reset and save buttons.
export default function EntryHeader({ entry, content }) {
  // Read the texts and icons of the entry.
  const { copyLabel, copyIcon: CopyIcon, resetLabel, resetIcon: ResetIcon, saveLabel, customizedLabel, unsavedLabel } = adminSiteContentText.entry;
  const dirty = content.isDirty(entry);
  const customized = content.isCustomized(entry);

  // Render the key, the state pills and the buttons.
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span className="inline-flex max-w-full items-center gap-1 rounded-lg bg-gold-soft/70 px-2 py-1 font-mono text-[10px] font-bold">
          <span className="break-all">{entry.key}</span>
          <button type="button" onClick={() => content.copyKey(entry)} aria-label={`${copyLabel}: ${entry.key}`} title={copyLabel} className="grid size-4 shrink-0 place-items-center rounded text-xs text-muted transition-colors hover:text-charcoal">
            <CopyIcon aria-hidden="true" />
          </button>
        </span>
        <span className="text-[9px] font-bold uppercase tracking-wider text-muted">{entry.page}</span>
        {dirty && <StatusPill tone="warning">{unsavedLabel}</StatusPill>}
        {!dirty && customized && <StatusPill tone="warning">{customizedLabel}</StatusPill>}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" disabled={content.busy || (!customized && !dirty)} onClick={() => content.askReset(entry)} aria-label={`${resetLabel}: ${entry.key}`} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:bg-alabaster hover:text-charcoal disabled:cursor-not-allowed disabled:opacity-40">
          <ResetIcon aria-hidden="true" className="size-3.5" />
          {resetLabel}
        </button>
        <button type="button" disabled={content.busy || !dirty} onClick={() => content.saveOne(entry)} aria-label={`${saveLabel}: ${entry.key}`} className="rounded-full bg-gold px-3.5 py-1.5 text-[11px] font-bold uppercase text-charcoal transition-colors hover:bg-gold-deep hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
          {saveLabel}
        </button>
      </div>
    </div>
  );
}
