// Import React helpers.
import { useEffect, useRef, useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminCourse, deleteAdminCourse, getAdminCourse, getAdminCourseStats, getAdminCourses, updateAdminCourse, uploadAdminCourseCover } from '../api/adminCourses.api';
import { getAdminTrainers } from '../api/adminTrainers.api';
import { buildCourseBody, canPublish } from '../utils/buildAdminCourseModel';
import { describeApiError } from '../utils/describeApiError';
import { adminCoursesText } from '../data/admin/adminCourses';
import { adminSharedText } from '../data/admin/adminShared';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the course list.
const { filters, messages, table } = adminCoursesText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Replace one course of a list by its new version.
const replaceCourse = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the course list: chip, trainer, search, browser page, the open form, the archive and delete questions, the notices and the actions.
// The hook is mounted when the courses tab opens for the first time, so everything loads then.
export function useAdminCourses() {
  // Selected chip, trainer and the typed search text; the search is sent after the delay.
  const [chip, setChip] = useState('all');
  const [trainer, setTrainer] = useState('');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chip decides the status that is sent; the chip that shows everything sends none.
  const status = filters.find((filter) => filter.id === chip)?.status || undefined;

  // Load the list, the statistics and the trainers of the select; a changed filter cancels the older list request.
  const list = useRefreshableResource(getAdminCourses, { status, trainer: trainer || undefined, q: search || undefined });
  const stats = useRefreshableResource(getAdminCourseStats);
  const trainers = useRefreshableResource(getAdminTrainers);

  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
  }

  // Browser page; it returns to the first page whenever the chip, the trainer or the search text changes.
  const [page, setPage] = useState(1);
  const pageKey = `${chip}|${trainer}|${search}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // Open form ({ mode, course, detail }) where "detail" is "loading", "error" or "ready"; ids of the courses that wait for a question.
  const [form, setForm] = useState(null);
  const [archiveId, setArchiveId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form, a row action and a confirm step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const archiveMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();
  // Controller of the detail request that is running; opening another course or closing the form cancels it.
  const detailRef = useRef(null);
  useEffect(() => () => detailRef.current?.abort(), []);

  // Reload the statistics quietly after a successful write.
  const afterWrite = () => stats.refresh();

  // Load the course with its lessons for the edit form.
  const loadDetail = async (course) => {
    detailRef.current?.abort();
    const controller = new AbortController();
    detailRef.current = controller;
    setForm({ mode: 'edit', course, detail: 'loading' });
    try {
      const detailed = await getAdminCourse({ id: course.id, signal: controller.signal });
      if (controller.signal.aborted) return;
      setForm({ mode: 'edit', course: detailed, detail: 'ready' });
    } catch (failure) {
      if (controller.signal.aborted || failure?.name === 'AbortError') return;
      setForm({ mode: 'edit', course, detail: 'error' });
    }
  };

  // Close every question before a panel opens.
  const closeQuestions = () => {
    archiveMutation.reset();
    deleteMutation.reset();
    setArchiveId(null);
    setDeleteId(null);
  };
  // Open the form for a new course.
  const openAdd = () => {
    detailRef.current?.abort();
    formMutation.reset();
    closeQuestions();
    setForm({ mode: 'add', course: null, detail: 'ready' });
  };
  // Open the form for an existing course; its lessons are loaded first.
  const openEdit = (course) => {
    formMutation.reset();
    closeQuestions();
    loadDetail(course);
  };
  // Try the detail request of the open edit form again.
  const retryDetail = () => {
    if (form?.course) loadDetail(form.course);
  };
  // Close the form without saving.
  const closeForm = () => {
    detailRef.current?.abort();
    formMutation.reset();
    setForm(null);
  };

  // Save the form: create a course or send only the changed fields, then upload the chosen cover.
  // A failed upload keeps the saved course and leaves the panel open in edit mode.
  const saveCourse = async ({ values, file }) => {
    const course = form?.course ?? null;
    const changes = course ? buildCourseBody(values, course) : null;
    const hasChanges = !course || Object.keys(changes).length > 0;
    // Nothing changed and no cover chosen: no request and the panel closes.
    if (!hasChanges && !file) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(async () => {
      let saved = course;
      if (hasChanges) saved = course ? await updateAdminCourse({ id: course.id, changes }) : await createAdminCourse({ values });
      let coverError = '';
      if (file) {
        try {
          saved = await uploadAdminCourseCover({ id: saved.id, file });
        } catch (failure) {
          // A cancelled request is not a failed upload.
          if (failure?.name === 'AbortError') throw failure;
          coverError = describeApiError(failure).error || adminSharedText.fallbackError;
        }
      }
      return { saved, coverError };
    });
    if (!result.ok) return;
    const { saved, coverError } = result.value;
    // An edited course replaces its row; a new course appears after a quiet reload of the list.
    if (course) setRows((current) => replaceCourse(current, saved));
    else list.refresh();
    afterWrite();
    if (coverError) {
      setForm({ mode: 'edit', course: { ...saved, lessons: values.lessons }, detail: 'ready' });
      show('error', messages.coverFailed(coverError));
      return;
    }
    setForm(null);
    show('success', course ? messages.saved(saved) : messages.created(saved));
  };

  // Send one change of a course with a single patch, replace the row by the answer and show the result.
  const patchCourse = async (course, changes, successMessage) => {
    const result = await rowMutation.run(() => updateAdminCourse({ id: course.id, changes }));
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return false;
    }
    setRows((current) => replaceCourse(current, result.value));
    afterWrite();
    show('success', successMessage(result.value));
    return true;
  };

  // Publish a course; the description and the lessons are checked first and nothing is sent when one is missing.
  // The list does not carry the lessons, so they are loaded once when the row does not know them.
  const publish = async (course) => {
    if (!course.description) {
      show('error', messages.publishNeeds);
      return;
    }
    let checked = course;
    if (course.lessons.length === 0) {
      const result = await rowMutation.run(() => getAdminCourse({ id: course.id }));
      if (!result.ok) {
        if (result.error) show('error', result.error);
        return;
      }
      checked = result.value;
    }
    if (!canPublish(checked)) {
      show('error', messages.publishNeeds);
      return;
    }
    await patchCourse(course, { status: 'published' }, messages.published);
  };
  // Feature or unfeature a course at once.
  const toggleFeatured = (course) => patchCourse(course, { is_featured: !course.featured }, course.featured ? messages.unfeatured : messages.featured);

  // Open the archive question after closing the form and the delete question.
  const requestArchive = (course) => {
    closeQuestions();
    setForm(null);
    setArchiveId(course.id);
  };
  // Close the archive question.
  const cancelArchive = () => {
    archiveMutation.reset();
    setArchiveId(null);
  };
  // Archive the course once; a refusal stays visible in the question.
  const confirmArchive = async (course) => {
    const result = await archiveMutation.run(() => updateAdminCourse({ id: course.id, changes: { status: 'archived' } }));
    if (!result.ok) return;
    setRows((current) => replaceCourse(current, result.value));
    setArchiveId(null);
    afterWrite();
    show('success', messages.archived(result.value));
  };

  // Open the delete question after closing the form and the archive question.
  const requestDelete = (course) => {
    closeQuestions();
    setForm(null);
    setDeleteId(course.id);
  };
  // Close the delete question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Send the delete request once and remove the row after success; a refusal stays visible in the question.
  const confirmDelete = async (course) => {
    const result = await deleteMutation.run(() => deleteAdminCourse({ id: course.id }));
    if (!result.ok) return;
    setRows((current) => current.filter((item) => item.id !== course.id));
    setDeleteId(null);
    afterWrite();
    show('success', messages.deleted(course));
  };
  // Archive a course that cannot be deleted because members are enrolled and close the question after success.
  const archiveInstead = async (course) => {
    if (await patchCourse(course, { status: 'archived' }, messages.archived)) {
      deleteMutation.reset();
      setDeleteId(null);
    }
  };

  return {
    chip,
    setChip,
    trainer,
    setTrainer,
    query,
    setQuery,
    trainers: trainers.data ?? [],
    rows,
    visible,
    total: rows.length,
    page: currentPage,
    setPage,
    pageCount,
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
    rowBusy: rowMutation.busy,
    archiveId,
    archiveBusy: archiveMutation.busy,
    archiveError: archiveMutation.error,
    deleteId,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    openAdd,
    openEdit,
    retryDetail,
    closeForm,
    saveCourse,
    publish,
    toggleFeatured,
    requestArchive,
    cancelArchive,
    confirmArchive,
    requestDelete,
    cancelDelete,
    confirmDelete,
    archiveInstead,
  };
}
