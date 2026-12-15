// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { getAdminTrainerHours, saveAdminTrainerHours } from '../api/adminTrainerHours.api';
import { buildHoursSummary } from '../utils/buildWeekWindows';
import { adminTrainerHoursText } from '../data/admin/trainerHours';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the page.
const { messages } = adminTrainerHoursText;

// Quiet time in milliseconds after the last key press before the search is sent.
const SEARCH_DELAY_MS = 350;

// Add trainers to the known ones; a trainer that is known already is replaced by the newer version and keeps its place.
const mergeTrainers = (known, list) => {
  const byId = new Map(known.map((item) => [item.id, item]));
  list.forEach((item) => byId.set(item.id, item));
  return [...byId.values()];
};

// Own the trainer hours page: the loaded trainers, the search and the filter, the figures, the open editor, the save and the result messages.
export function useTrainerHours() {
  // Search text and the filter of trainers who take clients ("true" or "false"); an empty text means "no filter".
  const [query, setQuery] = useState('');
  const [accepting, setAccepting] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);

  // Load the hours; a changed search or filter cancels the older request and a quiet reload after a save keeps the cards on screen.
  const resource = useRefreshableResource(getAdminTrainerHours, { q: search || undefined, accepting: accepting || undefined });

  // Trainers of the page; the old ones stay on screen while a new answer is on its way, and the replacement of one trainer after a save is the only other copy.
  const [trainers, setTrainers] = useState([]);
  // Every trainer that a loaded list has held, newest version first kept by id; the figures and the trainer choices of the sessions tab follow from them.
  const [known, setKnown] = useState([]);
  const [source, setSource] = useState(null);
  if (resource.data !== source) {
    setSource(resource.data);
    if (resource.data) {
      setTrainers(resource.data);
      setKnown((current) => mergeTrainers(current, resource.data));
    }
  }
  // The answer of the backend already holds the search and the filter.
  const visible = trainers;

  // Figures of the statistic tiles follow from every trainer that was loaded, so a search or a filter does not change them.
  const summary = useMemo(() => buildHoursSummary(known), [known]);

  // Id of the trainer whose editor is open; only one editor is open at a time.
  const [editId, setEditId] = useState(null);
  // Result message of the last action and the mutation of the save.
  const { notice, show } = useActionNotice();
  const mutation = useAdminMutation();

  // Open the editor of a trainer and forget the refusal of an earlier one.
  const openEditor = (trainer) => {
    mutation.reset();
    setEditId(trainer.id);
  };
  // Close the editor without a request.
  const closeEditor = () => {
    mutation.reset();
    setEditId(null);
  };

  // Save the hours of a trainer with one request; the card is replaced by the answer and the figures follow.
  const saveHours = async (trainer, values) => {
    const result = await mutation.run(() => saveAdminTrainerHours({ id: trainer.id, values }));
    if (!result.ok) return;
    setTrainers((current) => current.map((item) => (item.id === result.value.id ? result.value : item)));
    setKnown((current) => mergeTrainers(current, [result.value]));
    setEditId(null);
    resource.refresh();
    show('success', messages.saved(result.value));
  };

  return {
    trainers: known,
    ready: known.length > 0 || source !== null,
    visible,
    summary,
    query,
    setQuery,
    accepting,
    setAccepting,
    filtered: search !== '' || accepting !== '',
    loading: resource.loading,
    error: resource.error,
    reload: resource.reload,
    refresh: resource.refresh,
    notice,
    editId,
    openEditor,
    closeEditor,
    saveHours,
    saving: mutation.busy,
    saveError: mutation.error,
    saveFieldErrors: mutation.fieldErrors,
  };
}
