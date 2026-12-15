// Import React helpers.
import { useCallback, useMemo, useRef, useState } from 'react';
// Import the API call that stores a completed lesson and the texts.
import { completeModule, undoModule } from '../api/coursePlayer.api';
import { playerText } from '../data/member/player';

// Choose the lesson the player opens first: the lesson marked as current, else the first unfinished lesson, else the last lesson.
function pickStartLesson(lessons) {
  const current = lessons.find((lesson) => lesson.current);
  if (current) return current.id;
  const firstOpen = lessons.find((lesson) => !lesson.completed);
  return (firstOpen ?? lessons[lessons.length - 1]).id;
}

// Own the progress through the lessons of one course: which lessons are finished, which one is open, which ones are locked and the saving of a finished lesson.
export function useLessonProgress({ lessons, enrollment, lessonsPerWeek }) {
  // Identifiers of the finished lessons; they start from the server data.
  const [completedIds, setCompletedIds] = useState(() => new Set(lessons.filter((lesson) => lesson.completed).map((lesson) => lesson.id)));
  // Identifier of the lesson in the player.
  const [selectedId, setSelectedId] = useState(() => pickStartLesson(lessons));
  // Progress percentage reported by the server; it starts from the player answer when that carries one.
  const [serverPercent, setServerPercent] = useState(() => (enrollment.progressPercent > 0 ? enrollment.progressPercent : null));
  // True while a completion request is running, and the message of the last failed one.
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  // Confirmation shown after a lesson was marked as not done.
  const [notice, setNotice] = useState('');
  // Guards against a second press in the same moment, before the interface has re-rendered.
  const savingRef = useRef(false);

  // Index and object of the lesson in the player.
  const selectedIndex = lessons.findIndex((lesson) => lesson.id === selectedId);
  const selected = lessons[selectedIndex];

  // A lesson is unlocked when it does not wait for the previous one, it is the first lesson, or the previous lesson is finished.
  const isUnlocked = useCallback((index) => !lessons[index].lockedUntilPrev || index === 0 || completedIds.has(lessons[index - 1].id), [lessons, completedIds]);

  // Lessons with the state that the lesson list needs: completed, playing, next or locked.
  const items = useMemo(
    () =>
      lessons.map((lesson, index) => {
        const completed = completedIds.has(lesson.id);
        const unlocked = isUnlocked(index);
        const state = lesson.id === selectedId ? 'playing' : completed ? 'completed' : unlocked ? 'next' : 'locked';
        return { ...lesson, completed, unlocked, state };
      }),
    [lessons, completedIds, isUnlocked, selectedId],
  );

  // Open a lesson when it is unlocked.
  const select = useCallback(
    (lessonId) => {
      const index = lessons.findIndex((lesson) => lesson.id === lessonId);
      if (index !== -1 && isUnlocked(index)) {
        setSelectedId(lessonId);
        setSaveError('');
      }
    },
    [lessons, isUnlocked],
  );

  // Save the lesson in the player on the server; the lesson counts as finished only after the server accepted it.
  const markComplete = useCallback(async () => {
    if (savingRef.current || !selected || enrollment.id === null || completedIds.has(selected.id)) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError('');
    setNotice('');
    try {
      const { progressPercent } = await completeModule(enrollment.id, selected.id);
      setCompletedIds((current) => new Set(current).add(selected.id));
      if (progressPercent !== null) setServerPercent(progressPercent);
    } catch (error) {
      setSaveError(error?.detail || playerText.lesson.saveError);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [selected, enrollment.id, completedIds]);

  // The only lesson whose completion can be taken back is the finished lesson with the highest position, because lessons unlock in order.
  const lastCompletedId = useMemo(() => {
    const finished = lessons.filter((lesson) => completedIds.has(lesson.id));
    return finished.length > 0 ? finished[finished.length - 1].id : null;
  }, [lessons, completedIds]);
  const canUndo = useCallback((moduleId) => lastCompletedId !== null && moduleId === lastCompletedId, [lastCompletedId]);

  // Take back the completion of a lesson on the server; the lesson counts as not done only after the server accepted it.
  const undo = useCallback(
    async (moduleId) => {
      if (savingRef.current || enrollment.id === null || !canUndo(moduleId)) return;
      savingRef.current = true;
      setSaving(true);
      setSaveError('');
      setNotice('');
      try {
        const { progressPercent } = await undoModule(enrollment.id, moduleId);
        setCompletedIds((current) => {
          const next = new Set(current);
          next.delete(moduleId);
          return next;
        });
        // The percentage of the answer replaces the local one; without it the local count is used again.
        setServerPercent(progressPercent);
        setNotice(playerText.lesson.undoneNotice);
      } catch (error) {
        setSaveError(error?.detail || playerText.lesson.undoError);
      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },
    [enrollment.id, canUndo],
  );

  // Open the following lesson when the member is allowed to see it.
  const nextUnlocked = selectedIndex + 1 < lessons.length && isUnlocked(selectedIndex + 1);
  const goNext = useCallback(() => {
    if (nextUnlocked) select(lessons[selectedIndex + 1].id);
  }, [nextUnlocked, select, lessons, selectedIndex]);

  // Numbers shown on the progress card.
  const total = lessons.length;
  const completedCount = completedIds.size;
  const remaining = total - completedCount;
  const computedPercent = Math.round((completedCount / total) * 100);

  // Expose the state, the derived numbers and the actions.
  return {
    items,
    selected,
    selectedCompleted: completedIds.has(selectedId),
    total,
    completedCount,
    // A finished course always reads 100; otherwise the server value wins over the local count.
    percent: remaining <= 0 ? 100 : (serverPercent ?? computedPercent),
    weeksRemaining: Math.ceil(remaining / lessonsPerWeek),
    week: selected.week || Math.ceil((selectedIndex + 1) / lessonsPerWeek),
    lessonNumber: selectedIndex + 1,
    hasNext: nextUnlocked,
    select,
    markComplete,
    undo,
    canUndo,
    goNext,
    saving,
    saveError,
    notice,
  };
}
