// Import React helpers.
import { useMemo, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { getSiteContentPages, getSiteImages, getSiteTexts, resetSiteImage, resetSiteText, saveSiteImage, updateSiteText } from '../api/adminSiteContent.api';
import { countDrafts } from '../utils/buildSiteContentModel';
import { validateImageFile } from '../utils/buildImageForm';
import { adminSiteContentText } from '../data/admin/siteContent';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { usePagedList } from './usePagedList';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the editor.
const { messages, pageSize } = adminSiteContentText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// The paged list shows every entry of its scope, and the search of the entries is done by the server or by this hook.
const matchesAll = () => true;
const noSearchText = () => '';

// Load the entries of the open kind; the kind "idle" loads nothing, so no request is sent while there is no group to ask for.
async function fetchEntries({ kind, page, q, customizedOnly, signal }) {
  if (kind === 'text') return { kind, items: await getSiteTexts({ page, q, customizedOnly, signal }) };
  if (kind === 'image') return { kind, items: await getSiteImages({ page, signal }) };
  return { kind, items: [] };
}

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Release the preview address of a chosen image file.
function releasePreview(draft) {
  if (draft?.previewUrl && typeof URL.revokeObjectURL === 'function') URL.revokeObjectURL(draft.previewUrl);
}

// Own the content editor: the open group and kind, the server filters, the drafts that are being typed, saving, resetting and the result messages.
export function useSiteContent() {
  // Open kind, group and the two checkboxes; the search text is sent to the server after a short delay.
  const [kind, setKind] = useState('text');
  const [groupId, setGroupId] = useState('');
  const [allPages, setAllPages] = useState(false);
  const [editedOnly, setEditedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // Text of the group filter in the group list.
  const [groupQuery, setGroupQuery] = useState('');
  // Drafts by key: the typed text of a text, and { file, previewUrl, alt } of an image. Both survive a change of group or kind.
  const [textDrafts, setTextDrafts] = useState({});
  const [imageDrafts, setImageDrafts] = useState({});
  // Entry that waits for the answer to the reset question, the refusal of the last reset and the refusal shown inside one card.
  const [resetQuestion, setResetQuestion] = useState(null);
  const [resetError, setResetError] = useState('');
  const [entryError, setEntryError] = useState(null);
  // True while "Save all" sends its requests one after another.
  const [batching, setBatching] = useState(false);
  // Result message of the last action and the mutation that runs every write once at a time.
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();
  const batchingRef = useRef(false);

  // Groups of the website; reloaded quietly after every write so the counts follow.
  const pages = useRefreshableResource(getSiteContentPages);
  const groups = useMemo(() => pages.data ?? [], [pages.data]);
  const hasGroups = groups.length > 0;
  // The open group falls back to the first one while nothing is chosen or the chosen group is gone.
  const activeGroupId = groups.some((group) => group.id === groupId) ? groupId : (groups[0]?.id ?? '');

  // Load the entries of the open kind and group; a changed filter cancels the older request and no request is sent without groups.
  const entries = useRefreshableResource(fetchEntries, {
    kind: hasGroups ? kind : 'idle',
    page: hasGroups && !allPages ? activeGroupId : undefined,
    q: kind === 'text' && search ? search : undefined,
    customizedOnly: kind === 'text' && editedOnly ? true : undefined,
  });
  const entriesReady = Boolean(entries.data) && entries.data.kind === kind;

  // Rows of the list; a saved entry replaces its row at once, and the quiet reload that follows brings the truth of the backend.
  const [rowsState, setRowsState] = useState({ source: null, items: [] });
  if (entries.data !== rowsState.source) setRowsState({ source: entries.data, items: entries.data?.items ?? [] });
  const rows = entriesReady ? rowsState.items : [];
  const replaceRow = (saved) => {
    if (!saved) return;
    setRowsState((current) => ({ ...current, items: current.items.map((item) => (item.key === saved.key ? saved : item)) }));
  };

  // Entries of the scope; images are searched and limited to the edited ones here, texts were filtered by the server.
  const scope = useMemo(() => {
    if (kind === 'text') return rows;
    const needle = query.trim().toLowerCase();
    return rows.filter((image) => (!editedOnly || image.customized) && (!needle || `${image.key} ${image.label}`.toLowerCase().includes(needle)));
  }, [rows, kind, query, editedOnly]);
  // Browser paging of the scope.
  const list = usePagedList({ items: scope, pageSize, initialFilter: 'all', matchesFilter: matchesAll, searchText: noSearchText, resetKey: `${activeGroupId}|${kind}|${allPages}|${editedOnly}|${search}|${kind === 'image' ? query : ''}` });

  // Number of entries and of edited entries of every group for the open kind.
  const groupCounts = useMemo(() => Object.fromEntries(groups.map((group) => [group.id, kind === 'text' ? { total: group.texts, edited: group.textsCustomized } : { total: group.images, edited: group.imagesCustomized }])), [groups, kind]);
  // Groups that match the group filter.
  const visibleGroups = useMemo(() => groups.filter((group) => group.label.toLowerCase().includes(groupQuery.trim().toLowerCase())), [groups, groupQuery]);

  // Helpers that describe the state of one entry.
  const valueOf = (entry) => textDrafts[entry.key] ?? entry.value;
  const imageDraftOf = (entry) => imageDrafts[entry.key] ?? null;
  const isDirty = (entry) => {
    if (kind === 'text') return textDrafts[entry.key] !== undefined && textDrafts[entry.key] !== entry.value;
    const draft = imageDrafts[entry.key];
    return Boolean(draft) && (Boolean(draft.file) || draft.alt !== entry.alt);
  };
  const isCustomized = (entry) => entry.customized;

  // Change the open group; the "All pages" checkbox is cleared.
  const openGroup = (id) => {
    setGroupId(id);
    setAllPages(false);
  };

  // Reload the groups and the entries without a loading state.
  const refreshAll = () => {
    pages.refresh();
    entries.refresh();
  };

  // Keep the text that is being typed; a text equal to the saved one is no draft.
  const setDraft = (entry, value) => {
    setEntryError(null);
    setTextDrafts((current) => {
      const next = { ...current };
      if (value === entry.value) delete next[entry.key];
      else next[entry.key] = value;
      return next;
    });
  };

  // Forget the draft of a text or of an image; the preview address of an image is released.
  const dropTextDraft = (key) =>
    setTextDrafts((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
  const dropImageDraft = (key) =>
    setImageDrafts((current) => {
      releasePreview(current[key]);
      const next = { ...current };
      delete next[key];
      return next;
    });

  // Keep the description that is being typed for an image; a description equal to the saved one without a chosen file is no draft.
  const setImageAlt = (entry, alt) => {
    setEntryError(null);
    setImageDrafts((current) => {
      const draft = current[entry.key] ?? { file: null, previewUrl: '', alt: entry.alt };
      const next = { ...current, [entry.key]: { ...draft, alt } };
      if (!draft.file && alt === entry.alt) delete next[entry.key];
      return next;
    });
  };

  // Check a chosen image file and keep it as the draft with a preview; a refused file shows its sentence inside the card and sends nothing.
  const setImageFile = (entry, file) => {
    const problem = validateImageFile(file);
    if (problem) {
      setEntryError({ key: entry.key, message: problem });
      return;
    }
    if (!file) return;
    setEntryError(null);
    setImageDrafts((current) => {
      releasePreview(current[entry.key]);
      const previewUrl = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';
      return { ...current, [entry.key]: { file, previewUrl, alt: current[entry.key]?.alt ?? entry.alt } };
    });
  };

  // Save one entry: a text sends its English value, an image sends the file with its description or only the description.
  const saveOne = async (entry) => {
    if (!isDirty(entry)) return;
    setEntryError(null);
    const draft = kind === 'text' ? textDrafts[entry.key] : imageDrafts[entry.key];
    const result = await mutation.run(() => (kind === 'text' ? updateSiteText({ key: entry.key, en: draft }) : saveSiteImage({ key: entry.key, file: draft.file, alt: draft.alt })));
    if (!result.ok) {
      if (result.error || result.fieldErrors) setEntryError({ key: entry.key, message: refusalOf(result) });
      return;
    }
    replaceRow(result.value);
    if (kind === 'text') dropTextDraft(entry.key);
    else dropImageDraft(entry.key);
    refreshAll();
    show('success', kind === 'text' ? messages.saved(entry.key) : messages.imageSaved(entry.key));
  };

  // Save every changed text one after another; the first refusal stops the run and the drafts that were not saved stay.
  const saveAll = async () => {
    const changes = Object.entries(textDrafts);
    if (changes.length === 0) {
      show('info', messages.nothingToSave);
      return;
    }
    if (batchingRef.current) return;
    batchingRef.current = true;
    setBatching(true);
    let saved = 0;
    let stopped = null;
    for (const [key, en] of changes) {
      const result = await mutation.run(() => updateSiteText({ key, en }));
      if (!result.ok) {
        stopped = { key, sentence: refusalOf(result) };
        break;
      }
      replaceRow(result.value);
      dropTextDraft(key);
      saved += 1;
    }
    batchingRef.current = false;
    setBatching(false);
    refreshAll();
    if (stopped) show('error', messages.saveAllStopped(saved, stopped.key, stopped.sentence));
    else show('success', messages.savedMany(saved));
  };

  // Decide what the reset button does: a draft without a saved change is dropped without a request, a saved change asks first.
  const askReset = (entry) => {
    setResetError('');
    if (!entry.customized) {
      if (kind === 'text') dropTextDraft(entry.key);
      else dropImageDraft(entry.key);
      return;
    }
    setResetQuestion({ kind, key: entry.key });
  };
  const cancelReset = () => {
    setResetError('');
    setResetQuestion(null);
  };

  // Put one entry back to its original after the question was answered; the draft goes with it.
  const resetOne = async (entry) => {
    const result = await mutation.run(() => (kind === 'text' ? resetSiteText({ key: entry.key }) : resetSiteImage({ key: entry.key })));
    if (!result.ok) {
      if (result.error || result.fieldErrors) setResetError(refusalOf(result));
      return;
    }
    replaceRow(result.value);
    if (kind === 'text') dropTextDraft(entry.key);
    else dropImageDraft(entry.key);
    setResetQuestion(null);
    refreshAll();
    show('success', messages.reset(entry.key));
  };

  // Copy the key of an entry to the clipboard.
  const copyKey = async (entry) => {
    try {
      await navigator.clipboard.writeText(entry.key);
      show('success', messages.copied(entry.key));
    } catch {
      show('error', messages.copyFailed);
    }
  };

  return {
    groups,
    groupCounts,
    visibleGroups,
    groupQuery,
    setGroupQuery,
    groupId: activeGroupId,
    openGroup,
    kind,
    setKind,
    allPages,
    setAllPages,
    editedOnly,
    setEditedOnly,
    query,
    setQuery,
    visible: list.visible,
    total: list.total,
    page: list.page,
    pageCount: list.pageCount,
    setPage: list.setPage,
    firstIndex: list.firstIndex,
    scopeCount: scope.length,
    unsavedCount: countDrafts(textDrafts),
    pagesState: { loading: pages.loading, error: pages.error, retry: pages.reload },
    entriesState: { loading: entries.loading || (!entries.error && !entriesReady), error: entries.error, retry: entries.reload },
    valueOf,
    imageDraftOf,
    isDirty,
    isCustomized,
    setDraft,
    setImageAlt,
    setImageFile,
    saveOne,
    saveAll,
    askReset,
    cancelReset,
    resetQuestion,
    resetError,
    resetOne,
    entryError,
    copyKey,
    busy: mutation.busy || batching,
    notice,
  };
}
