// Import React helpers.
import { useMemo, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminClass, deleteAdminClass, getAdminClassStats, getAdminClasses, updateAdminClass } from '../api/adminClasses.api';
import { getAdminTrainers } from '../api/adminTrainers.api';
import { buildChoiceOptions, buildClassBody, buildGridRows, buildLocations, buildTrainerOptions } from '../utils/buildAdminClassModel';
import { getGymWeekdayIndex } from '../utils/getGymWeekday';
import { adminClassesText } from '../data/admin/classes';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the timetable.
const { messages, form: formText } = adminClassesText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;
// Value of the first option of the location filter, which shows every class.
const ALL_LOCATIONS = 'all';

// Replace one class of a list by its new version.
const replaceClass = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Pick the sentence that explains a refused request: the sentence of the backend, the messages of its fields, or a generic text.
const refusalOf = (result) => result.error || Object.values(result.fieldErrors ?? {}).filter(Boolean).join(' ') || adminSharedText.fallbackError;

// Add the classes of a loaded list to the classes seen so far; a class that was seen before is replaced by its newer version.
// The filter options come from this collection, so they stay complete while a filter narrows the list.
const mergeSeen = (seen, list) => {
  const byId = new Map(seen.map((item) => [item.id, item]));
  list.forEach((item) => byId.set(item.id, item));
  return [...byId.values()];
};

// Own the timetable: the location, category, level, coach, price and day filters, the paused switch, the search, the day of the phone layout, the statistics, the open form or roster, the delete question and the notices.
// A read-only timetable (the front desk) never offers to add, edit, delete or remove anything; the flag is passed on to the components that draw those controls.
export function useClassTimetable({ readOnly = false } = {}) {
  // Paused switch, the typed search text (sent after the delay) and the chosen location chip.
  const [showPaused, setShowPaused] = useState(false);
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  const [location, setLocation] = useState(ALL_LOCATIONS);
  // The category, level, coach (trainer id), price ("true" paid, "false" free) and weekday (number text, 0 is Monday) filters; an empty text means "no filter".
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [coach, setCoach] = useState('');
  const [paid, setPaid] = useState('');
  const [day, setDay] = useState('');
  // Day shown by the phone layout; it starts on today on the clock of the gym.
  const [todayIndex] = useState(() => getGymWeekdayIndex());
  const [dayIndex, setDayIndex] = useState(todayIndex);

  // Load the list and the statistics; a changed switch, search or filter cancels the older list request.
  const list = useRefreshableResource(getAdminClasses, {
    includePaused: showPaused,
    q: search || undefined,
    category: category || undefined,
    level: level || undefined,
    trainer: coach || undefined,
    paid: paid || undefined,
    day: day || undefined,
  });
  const stats = useRefreshableResource(getAdminClassStats);

  // Rows of the list; the old rows stay on screen while a new list is on its way, so the location chips do not flash.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  // Every class that a loaded list has held, which the options of the filters are built from.
  const [seen, setSeen] = useState([]);
  if (list.data !== source) {
    setSource(list.data);
    if (list.data) {
      setRows(list.data);
      setSeen((current) => mergeSeen(current, list.data));
    }
  }

  // Locations of the loaded classes; a chosen location that no longer exists falls back to every class.
  const locations = useMemo(() => buildLocations(rows), [rows]);
  const activeLocation = locations.includes(location) ? location : ALL_LOCATIONS;
  // Options of the category, level and coach filters, built from every class seen so far.
  const filterCategories = useMemo(() => buildChoiceOptions(seen, { valueKey: 'category', labelKey: 'categoryLabel', defaults: [] }), [seen]);
  const filterLevels = useMemo(() => buildChoiceOptions(seen, { valueKey: 'level', labelKey: 'levelLabel', defaults: [] }), [seen]);
  const coaches = useMemo(() => buildTrainerOptions(seen), [seen]);
  // Classes that the schedule shows: the backend applies every filter except the location, which narrows the loaded classes.
  const visible = useMemo(() => rows.filter((item) => activeLocation === ALL_LOCATIONS || item.location === activeLocation), [rows, activeLocation]);
  // Start times of the grid and the classes of every day and time, so a cell finds its classes quickly.
  const gridRows = useMemo(() => buildGridRows(visible), [visible]);
  const cells = useMemo(() => {
    const map = new Map();
    visible.forEach((item) => {
      const key = `${item.dayOfWeek}-${item.startTime}`;
      map.set(key, [...(map.get(key) ?? []), item]);
    });
    return map;
  }, [visible]);
  // Options of the category and level selects of the form.
  const categoryOptions = useMemo(() => buildChoiceOptions(seen, { valueKey: 'category', labelKey: 'categoryLabel', defaults: [formText.defaults.category] }), [seen]);
  const levelOptions = useMemo(() => buildChoiceOptions(seen, { valueKey: 'level', labelKey: 'levelLabel', defaults: [formText.defaults.level] }), [seen]);

  // Trainers for the select of the form; they load once, when a form opens for the first time.
  const [trainers, setTrainers] = useState([]);
  const trainersRequested = useRef(false);
  const loadTrainers = () => {
    if (trainersRequested.current) return;
    trainersRequested.current = true;
    getAdminTrainers()
      .then(setTrainers)
      .catch(() => {
        // A failed request may be repeated the next time a form opens.
        trainersRequested.current = false;
      });
  };

  // Open form ({ mode, item, prefill }), the class whose roster is open and whether the delete question is open.
  const [form, setForm] = useState(null);
  const [roster, setRoster] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so the form and the delete question never block each other.
  const formMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Open the form for a new class; the cell that was pressed can fill the day and the time. Any open roster or question closes.
  const openAdd = (prefill = null) => {
    formMutation.reset();
    deleteMutation.reset();
    setDeleteOpen(false);
    setRoster(null);
    loadTrainers();
    setForm({ mode: 'add', item: null, prefill });
  };
  // Open the form for an existing class.
  const openEdit = (item) => {
    formMutation.reset();
    deleteMutation.reset();
    setDeleteOpen(false);
    setRoster(null);
    loadTrainers();
    setForm({ mode: 'edit', item, prefill: null });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    deleteMutation.reset();
    setDeleteOpen(false);
    setForm(null);
  };
  // Open the roster of a class; it replaces an open form.
  const openRoster = (item) => {
    formMutation.reset();
    deleteMutation.reset();
    setDeleteOpen(false);
    setForm(null);
    setRoster(item);
  };
  // Close the roster.
  const closeRoster = () => setRoster(null);

  // Reload the list and the statistics without a loading state.
  const refreshAll = () => {
    list.refresh();
    stats.refresh();
  };

  // Save the form: create a class or send only the changed fields. Nothing changed means no request and the panel closes.
  const saveClass = async ({ values }) => {
    const item = form?.item ?? null;
    const changes = item ? buildClassBody(values, item) : null;
    if (item && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (item ? updateAdminClass({ id: item.id, changes }) : createAdminClass({ values })));
    if (!result.ok) return;
    const saved = result.value;
    // An edited class replaces its tile at once; everything is then reloaded quietly because a change can move members in.
    if (item && saved) setRows((current) => replaceClass(current, saved));
    refreshAll();
    setForm(null);
    show('success', item ? messages.saved(saved ?? item) : messages.created(saved ?? values));
  };

  // Open the delete question inside the form panel.
  const requestDelete = () => {
    deleteMutation.reset();
    setDeleteOpen(true);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteOpen(false);
  };
  // Delete the class once; a refusal shows as the notice and the tile stays.
  const confirmDelete = async () => {
    const item = form?.item;
    if (!item) return;
    const result = await deleteMutation.run(() => deleteAdminClass({ id: item.id }));
    setDeleteOpen(false);
    if (!result.ok) {
      if (result.error || result.fieldErrors) show('error', refusalOf(result));
      return;
    }
    setRows((current) => current.filter((entry) => entry.id !== item.id));
    setForm(null);
    refreshAll();
    show('success', messages.deleted(item));
  };

  // A member was removed from the roster: reload the classes and the statistics quietly and show the sentence of the backend.
  const handleRosterChanged = (detail) => {
    refreshAll();
    show('success', detail || messages.removeDone);
  };

  return {
    readOnly,
    showPaused,
    setShowPaused,
    query,
    setQuery,
    location: activeLocation,
    setLocation,
    locations,
    category,
    setCategory,
    categories: filterCategories,
    level,
    setLevel,
    levels: filterLevels,
    coach,
    setCoach,
    coaches,
    paid,
    setPaid,
    day,
    setDay,
    todayIndex,
    dayIndex,
    setDayIndex,
    classes: rows,
    visible,
    gridRows,
    cells,
    categoryOptions,
    levelOptions,
    trainers,
    listLoading: list.loading,
    listError: list.error,
    reloadList: list.reload,
    stats: stats.data,
    statsLoading: stats.loading,
    statsError: stats.error,
    reloadStats: stats.reload,
    notice,
    form,
    formBusy: formMutation.busy,
    formError: formMutation.error,
    formFieldErrors: formMutation.fieldErrors,
    deleteOpen,
    deleteBusy: deleteMutation.busy,
    roster,
    openAdd,
    openEdit,
    closeForm,
    openRoster,
    closeRoster,
    saveClass,
    requestDelete,
    cancelDelete,
    confirmDelete,
    handleRosterChanged,
  };
}
