// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createCoachVideo, deleteCoachVideo, getCoachVideos, updateCoachVideo, uploadCoachVideoThumbnail } from '../api/coachVideos.api';
import { buildCoachVideoChanges, buildCoachVideoCreateBody, buildCoachVideoStats, matchesVideoTab } from '../utils/buildCoachVideoModel';
import { validateImageFile } from '../utils/buildImageForm';
import { adminSharedText } from '../data/admin/adminShared';
import { coachVideosText } from '../data/coach/videos';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the page and the delay of the search in milliseconds.
const { messages, tabs } = coachVideosText;
const SEARCH_DELAY_MS = 300;

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Own the machine videos of the coach: the list for the tab, the search text and the approval filter, the four tiles, the add and edit panel,
// the thumbnail upload, hide and show, and the two-step delete.
// The backend does the searching and the approval and tier filters.
export function useCoachVideos() {
  const [tab, setTab] = useState(tabs.items[0].id);
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query, SEARCH_DELAY_MS);
  const [approval, setApproval] = useState('all');
  // The tier of the open tab; the first tab shows every tier and sends no filter.
  const tier = tabs.items.find((item) => item.id === tab)?.tier ?? '';
  // The list that the page shows follows the search text, the approval filter and the tier.
  const list = useRefreshableResource(getCoachVideos, { q: search, status: approval === 'all' ? '' : approval, tier });
  // The whole list feeds the tiles and the open panel, so they stay the same while the filters change.
  const all = useRefreshableResource(getCoachVideos);
  const videos = useMemo(() => list.data ?? [], [list.data]);
  const everyVideo = useMemo(() => all.data ?? [], [all.data]);
  const visible = useMemo(() => videos.filter((video) => matchesVideoTab(video, tab)), [videos, tab]);
  const stats = useMemo(() => buildCoachVideoStats(everyVideo), [everyVideo]);
  const filtering = approval !== 'all' || search.trim() !== '';

  // Open panel ({ mode, id }) and the id of the video that waits for the delete answer.
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // The video of an open edit panel, taken from the latest answer so it stays current after an upload.
  const editing = form?.mode === 'edit' ? (everyVideo.find((video) => video.id === form.id) ?? null) : null;
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so the panel, the hide button, the delete question and the upload never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();
  const thumbnailMutation = useAdminMutation();

  // Refresh both lists after a change.
  const refreshAll = () => {
    list.refresh();
    all.refresh();
  };
  // Forget the state of every control of the panel.
  const resetControls = () => {
    formMutation.reset();
    rowMutation.reset();
    deleteMutation.reset();
    thumbnailMutation.reset();
    setDeleteId(null);
  };

  // Open the panel for a new video.
  const openAdd = () => {
    resetControls();
    setForm({ mode: 'add', id: null });
  };
  // Open the panel for an existing video.
  const openEdit = (video) => {
    resetControls();
    setForm({ mode: 'edit', id: video.id });
  };
  // Close the panel without saving.
  const closeForm = () => {
    resetControls();
    setForm(null);
  };

  // Save the panel: add a video or send only the changed fields. Nothing changed means no request and the panel closes.
  const save = async ({ values }) => {
    const video = editing;
    const changes = video ? buildCoachVideoChanges(video, values) : null;
    if (video && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (video ? updateCoachVideo(video.id, changes) : createCoachVideo(buildCoachVideoCreateBody(values))));
    if (!result.ok) return;
    setForm(null);
    refreshAll();
    show('success', result.value?.detail || (video ? messages.saved : messages.added));
  };

  // Hide a visible video or show a hidden one at once; the panel closes and a refusal is shown as the notice.
  const toggleActive = async () => {
    const video = editing;
    if (!video) return;
    const result = await rowMutation.run(() => updateCoachVideo(video.id, { is_active: !video.active }));
    if (!result.ok) {
      show('error', refusalOf(result));
      return;
    }
    setForm(null);
    refreshAll();
    show('success', video.active ? messages.hidden : messages.visible);
  };

  // Upload a thumbnail for the open video; a file that breaks the photo rules is refused before any request.
  const uploadThumbnail = async (file) => {
    const video = editing;
    if (!video) return;
    const problem = validateImageFile(file);
    if (problem) {
      thumbnailMutation.reset();
      show('error', problem);
      return;
    }
    const result = await thumbnailMutation.run(() => uploadCoachVideoThumbnail(video.id, file));
    if (!result.ok) return;
    refreshAll();
    show('success', result.value?.detail || messages.thumbnail);
  };

  // Open the delete question of the open video.
  const askDelete = () => {
    deleteMutation.reset();
    setDeleteId(editing?.id ?? null);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Delete the video once; a refusal stays inside the question and the video stays on the list.
  const confirmDelete = async () => {
    if (deleteId === null) return;
    const result = await deleteMutation.run(() => deleteCoachVideo(deleteId));
    if (!result.ok) return;
    setDeleteId(null);
    setForm(null);
    refreshAll();
    show('success', messages.deleted);
  };

  return {
    tab,
    setTab,
    query,
    setQuery,
    approval,
    setApproval,
    searching: search.trim() !== '',
    filtering,
    videos,
    everyCount: everyVideo.length,
    visible,
    stats,
    loading: list.loading,
    error: list.error,
    reload: () => {
      list.reload();
      all.reload();
    },
    statsLoading: all.loading,
    statsError: all.error,
    notice,
    form: form && (form.mode === 'add' || editing) ? { mode: form.mode, video: editing } : null,
    openAdd,
    openEdit,
    closeForm,
    save,
    busy: formMutation.busy,
    formError: formMutation.error,
    fieldErrors: formMutation.fieldErrors,
    danger: {
      rowBusy: rowMutation.busy,
      onToggle: toggleActive,
      deleteStep: deleteId === null ? null : { id: deleteId, busy: deleteMutation.busy, error: deleteMutation.error || Object.values(deleteMutation.fieldErrors).filter(Boolean).join(' ') },
      onAskDelete: askDelete,
      onConfirmDelete: confirmDelete,
      onCancelDelete: cancelDelete,
    },
    thumbnail: { busy: thumbnailMutation.busy, error: thumbnailMutation.error || Object.values(thumbnailMutation.fieldErrors).filter(Boolean).join(' '), onUpload: uploadThumbnail },
  };
}
