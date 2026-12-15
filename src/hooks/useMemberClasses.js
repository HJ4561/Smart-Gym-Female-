// Import React helpers.
import { useCallback, useMemo, useRef, useState } from 'react';
// Import the shared loader, the API calls, the error type and the helpers.
import { useRefreshableResource } from './useRefreshableResource';
import { bookClass, cancelClass, getClasses } from '../api/classes.api';
import { ApiError } from '../api/httpClient';
import { buildClassChoices, getGymWeekdayIndex, groupByDay, listMyClasses, summarizeClasses } from '../utils/buildClassesModel';
import { classesText } from '../data/member/classes';
import { useDebouncedValue } from './useDebouncedValue';

// Classes used while nothing has been loaded yet; one shared array keeps the memos stable.
const NO_CLASSES = [];

// Own the timetable of the member: the loaded classes, the selected day and the booking and cancel flows.
export function useMemberClasses() {
  // Load the timetable; refresh reloads it without a loading flash.
  const { data, loading, error, reload, refresh: refreshWhole } = useRefreshableResource(getClasses);
  // Search text typed by the member, selected level, category and coach (identifier); an empty value means "no filter".
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [category, setCategory] = useState('');
  const [trainer, setTrainer] = useState('');
  const search = useDebouncedValue(query.trim(), classesText.search.delayMs);
  const filtering = search !== '' || level !== '' || category !== '' || trainer !== '';
  // Load the narrowed timetable; a changed search or filter cancels the older request. The whole timetable above keeps feeding the tiles, the strip of my classes and the filter options.
  const narrowed = useRefreshableResource(getClasses, { q: search || undefined, level: level || undefined, category: category || undefined, trainer: trainer || undefined });
  const { refresh: refreshNarrowed } = narrowed;
  // Load both timetables again quietly; the narrowed one only matters while a search or filter is set.
  const refresh = useCallback(() => {
    refreshWhole();
    if (filtering) refreshNarrowed();
  }, [refreshWhole, refreshNarrowed, filtering]);
  // Day chip that is selected; the page opens on today's weekday on the clock of the gym.
  const [selectedDay, setSelectedDay] = useState(() => getGymWeekdayIndex());
  // Classes that the answer of a booking replaced; the replacements are valid for one loaded timetable only.
  const [replaced, setReplaced] = useState({ source: null, byId: {} });
  // Class that an action runs for, the class that waits for the second cancel press and the result of the last action.
  const [busyId, setBusyId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  // Paid session that waits for the second cancel press: its class and its date.
  const [confirmSession, setConfirmSession] = useState(null);
  const [notice, setNotice] = useState(null);
  // True after the server refused a booking because the member has no active membership.
  const [membershipBlocked, setMembershipBlocked] = useState(false);
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const running = useRef(false);

  // The classes of the loaded timetable with the replacements of the booking answers applied.
  const classes = useMemo(() => {
    if (!data) return NO_CLASSES;
    return replaced.source === data ? data.classes.map((item) => replaced.byId[item.id] ?? item) : data.classes;
  }, [data, replaced]);

  // The classes that the day chips and the day list show: the narrowed timetable while a search or filter is set, otherwise the whole timetable.
  const shown = useMemo(() => {
    if (!filtering) return classes;
    if (!narrowed.data) return NO_CLASSES;
    return replaced.source === data ? narrowed.data.classes.map((item) => replaced.byId[item.id] ?? item) : narrowed.data.classes;
  }, [filtering, classes, narrowed.data, data, replaced]);
  // Options of the level, category and coach filters, built from the whole timetable.
  const levelOptions = useMemo(() => buildClassChoices(classes, 'level', 'levelLabel'), [classes]);
  const categoryOptions = useMemo(() => buildClassChoices(classes, 'category', 'categoryLabel'), [classes]);
  const trainerOptions = useMemo(() => buildClassChoices(classes, 'trainerId', 'trainer'), [classes]);

  // Seven lists of classes, one per day, and the numbers shown in the chips and the tiles.
  const grouped = useMemo(() => groupByDay(shown), [shown]);
  const counts = useMemo(() => grouped.map((list) => list.length), [grouped]);
  const summary = useMemo(() => summarizeClasses(classes), [classes]);
  // The classes the member holds a place in, listed in the strip above the day chips.
  const myClasses = useMemo(() => listMyClasses(classes), [classes]);

  // Run one class action at a time; the result is shown as a notice.
  const act = useCallback(async (classId, task) => {
    if (running.current) return;
    running.current = true;
    setBusyId(classId);
    setNotice(null);
    setMembershipBlocked(false);
    try {
      await task();
    } catch (failure) {
      if (failure?.name === 'AbortError') return;
      const detail = failure instanceof ApiError ? failure.detail : '';
      setNotice({ status: 'error', message: detail || classesText.notice.errorFallback });
      // A missing membership offers a link to the profile page.
      if (failure instanceof ApiError && failure.status === 403) setMembershipBlocked(true);
      // A refused booking or cancel means the list may be out of date.
      // A paid class that the list still showed as free answers 402; the list is loaded again so its paid choices appear.
      if (failure instanceof ApiError && (failure.status === 400 || failure.status === 402)) refresh();
    } finally {
      running.current = false;
      setBusyId(null);
      setConfirmId(null);
      setConfirmSession(null);
    }
  }, [refresh]);

  // Book a weekly spot; the class of the answer replaces the one in the list, otherwise the list is loaded again.
  const book = useCallback(
    (classId) =>
      act(classId, async () => {
        const result = await bookClass(classId);
        if (result.classItem && data) {
          setReplaced((current) => ({ source: data, byId: { ...(current.source === data ? current.byId : {}), [result.classItem.id]: result.classItem } }));
        } else {
          refresh();
        }
        setNotice({ status: 'success', message: result.detail || classesText.notice.bookedFallback });
      }),
    [act, data, refresh],
  );

  // Leave a class or its waitlist; spots and waitlist positions change, so the list is loaded again quietly.
  const cancel = useCallback(
    (classId) =>
      act(classId, async () => {
        const detail = await cancelClass(classId);
        setNotice({ status: 'success', message: detail || classesText.notice.cancelledFallback });
        refresh();
      }),
    [act, refresh],
  );

  // Cancel one paid session of a class; the backend refunds it to the card and its sentence is shown as the notice.
  const cancelSession = useCallback(
    (classId, date) =>
      act(classId, async () => {
        const detail = await cancelClass(classId, { date });
        setNotice({ status: 'success', message: detail || classesText.notice.cancelledFallback });
        refresh();
      }),
    [act, refresh],
  );

  // Ask for the second press of the cancel button of a paid session, or give it up again.
  const askCancelSession = useCallback((classId, date) => setConfirmSession({ classId, date }), []);
  const keepSession = useCallback(() => setConfirmSession(null), []);

  // Ask for the second press of the cancel button, or give it up again.
  const askCancel = useCallback((classId) => setConfirmId(classId), []);
  const keepSpot = useCallback(() => setConfirmId(null), []);

  // Expose the state and the actions.
  return {
    data,
    loading,
    error,
    reload,
    days: data?.days ?? classesText.fallbackDays,
    selectedDay,
    selectDay: setSelectedDay,
    query,
    setQuery,
    level,
    setLevel,
    category,
    setCategory,
    trainer,
    setTrainer,
    levelOptions,
    categoryOptions,
    trainerOptions,
    filtering,
    listLoading: filtering && narrowed.loading,
    listError: filtering ? narrowed.error : null,
    reloadList: narrowed.reload,
    visible: grouped[selectedDay] ?? NO_CLASSES,
    counts,
    summary,
    myClasses,
    busyId,
    confirmId,
    askCancel,
    keepSpot,
    confirmSession,
    askCancelSession,
    keepSession,
    book,
    cancel,
    cancelSession,
    notice,
    membershipBlocked,
  };
}
