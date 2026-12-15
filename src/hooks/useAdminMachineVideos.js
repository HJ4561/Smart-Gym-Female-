// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminMachineVideo, deleteAdminMachineVideo, getAdminMachineVideos, updateAdminMachineVideo } from '../api/adminMachineVideos.api';
import { buildVideoChanges } from '../utils/buildAdminMachineVideoModel';
import { adminMachinesText } from '../data/admin/machines';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';

// Messages shown after actions.
const { messages } = adminMachinesText.videos;

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Own the videos of one machine: the list, the add and edit form, hide and show, and the delete question.
// The list loads when a machine is given; the previous request is cancelled when the machine changes or the panel closes.
export function useAdminMachineVideos(machine) {
  const machineId = machine?.id ?? null;
  // Loading state and the videos of the machine.
  const [state, setState] = useState({ status: 'loading', videos: [] });
  const controllerRef = useRef(null);
  // Open form ({ mode, video }) and the id of the video that waits for the delete answer.
  const [form, setForm] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so the form, a row action and the delete question never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Load the list; a quiet load keeps the videos on screen while the new answer is on its way.
  const load = useCallback(
    (quiet) => {
      if (machineId === null) return;
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      if (!quiet) setState({ status: 'loading', videos: [] });
      getAdminMachineVideos(machineId, { signal: controller.signal })
        .then((videos) => {
          if (!controller.signal.aborted) setState({ status: 'ready', videos });
        })
        .catch((error) => {
          if (controller.signal.aborted || error?.name === 'AbortError') return;
          // A failed quiet load keeps the videos that are on screen.
          setState((current) => (quiet && current.status === 'ready' ? current : { status: 'error', videos: [] }));
        });
    },
    [machineId],
  );

  // Load when a machine is given and cancel the request when the machine changes or the panel closes.
  useEffect(() => {
    load(false);
    return () => controllerRef.current?.abort();
  }, [load]);

  // Open the form for a new video; an open delete question closes.
  const openAdd = () => {
    formMutation.reset();
    deleteMutation.reset();
    setDeleteId(null);
    setForm({ mode: 'add', video: null });
  };
  // Open the form for an existing video.
  const openEdit = (video) => {
    formMutation.reset();
    deleteMutation.reset();
    setDeleteId(null);
    setForm({ mode: 'edit', video });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    setForm(null);
  };

  // Save the form: add a video or send only the changed fields. Nothing changed means no request and the form closes.
  const save = async ({ values }) => {
    const video = form?.video ?? null;
    const changes = video ? buildVideoChanges(video, values) : null;
    if (video && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (video ? updateAdminMachineVideo({ id: video.id, changes }) : createAdminMachineVideo({ machineId, values })));
    if (!result.ok) return;
    setForm(null);
    load(true);
    show('success', messages.saved);
  };

  // Hide a visible video or show a hidden one at once; a refusal is shown as the notice.
  const toggleActive = async (video) => {
    const result = await rowMutation.run(() => updateAdminMachineVideo({ id: video.id, changes: { is_active: !video.active } }));
    if (!result.ok) {
      if (result.error || result.fieldErrors) show('error', refusalOf(result));
      return;
    }
    load(true);
  };

  // Open the delete question of one video.
  const askDelete = (video) => {
    deleteMutation.reset();
    setForm(null);
    setDeleteId(video.id);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Delete the video once; a refusal stays inside the question and the video stays on the list.
  const confirmDelete = async () => {
    if (deleteId === null) return;
    const result = await deleteMutation.run(() => deleteAdminMachineVideo({ id: deleteId }));
    if (!result.ok) return;
    setDeleteId(null);
    load(true);
    show('success', messages.deleted);
  };

  return {
    status: state.status,
    videos: state.videos,
    reload: () => load(false),
    notice,
    form,
    openAdd,
    openEdit,
    closeForm,
    save,
    busy: formMutation.busy,
    error: formMutation.error,
    fieldErrors: formMutation.fieldErrors,
    rowBusy: rowMutation.busy,
    toggleActive,
    askDelete,
    deleteStep: deleteId === null ? null : { id: deleteId, busy: deleteMutation.busy, error: deleteMutation.error || Object.values(deleteMutation.fieldErrors).filter(Boolean).join(' ') },
    confirmDelete,
    cancelDelete,
  };
}
