// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminStaffMember, deleteAdminStaffMember, getAdminStaff, getAdminStaffStats, resetAdminStaffTwoFactor, sendAdminStaffSignIn, updateAdminStaffMember } from '../api/adminStaff.api';
import { buildStaffBody } from '../utils/buildAdminStaffModel';
import { humanizeCode } from '../utils/humanizeCode';
import { buildCsv, downloadTextFile } from '../utils/downloadCsv';
import { getSession } from '../utils/authSession';
import { adminStaffText, formatShift } from '../data/admin/staff';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Texts and options of the roster.
const { header, messages, statuses, table } = adminStaffText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;
// Replace one member of a list by its new version.
const replaceMember = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the roster: role chip, status filter, search, browser page, the open form, the suspend, sign-in and 2-step reset questions, export and the result messages.
export function useStaffRoster() {
  // Selected role chip, status and the typed search text; the search is sent after the delay.
  const [role, setRole] = useState('all');
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);

  // Load the list and the statistics; a changed filter cancels the older list request.
  const list = useRefreshableResource(getAdminStaff, { role: role === 'all' ? undefined : role, status: statusFilter || undefined, search: search || undefined });
  const stats = useRefreshableResource(getAdminStaffStats);

  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
  }

  // Browser page; it returns to the first page whenever a filter or the search text changes.
  const [page, setPage] = useState(1);
  const pageKey = `${role}|${statusFilter}|${search}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // Email of the signed-in person, so the own row can be recognised.
  const selfEmail = (getSession()?.user?.email ?? '').toLowerCase();
  const isSelf = (member) => Boolean(selfEmail) && member.email.toLowerCase() === selfEmail;

  // Open form ({ mode, member }) and the ids of the members that wait for a question.
  const [form, setForm] = useState(null);
  const [suspendId, setSuspendId] = useState(null);
  const [signInId, setSignInId] = useState(null);
  const [resetTwoFactorId, setResetTwoFactorId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // One mutation per kind of control, so a form, a row action and a confirm step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const suspendMutation = useAdminMutation();
  const signInMutation = useAdminMutation();
  const resetTwoFactorMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Close every open question.
  const closeQuestions = () => {
    suspendMutation.reset();
    signInMutation.reset();
    resetTwoFactorMutation.reset();
    deleteMutation.reset();
    setSuspendId(null);
    setSignInId(null);
    setResetTwoFactorId(null);
    setDeleteId(null);
  };
  // Open the form for a new member.
  const openAdd = () => {
    formMutation.reset();
    closeQuestions();
    setForm({ mode: 'add', member: null });
  };
  // Open the form for an existing member.
  const openEdit = (member) => {
    formMutation.reset();
    closeQuestions();
    setForm({ mode: 'edit', member });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    setForm(null);
  };

  // Save the form: create a member or send only the changed fields.
  const saveMember = async ({ values }) => {
    const member = form?.member ?? null;
    const changes = member ? buildStaffBody(values, member) : null;
    // Nothing changed: no request and the panel closes.
    if (member && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (member ? updateAdminStaffMember({ id: member.id, changes }) : createAdminStaffMember({ values })));
    if (!result.ok) return;
    // An edited member replaces its row; a new member appears after a quiet reload of the list.
    if (member) setRows((current) => replaceMember(current, result.value));
    else list.refresh();
    stats.refresh();
    setForm(null);
    if (member) show('success', messages.saved(result.value));
    else show(result.value.followUpFailed ? 'error' : 'success', result.value.followUpFailed ? messages.createdPartial(result.value) : messages.created(result.value));
  };

  // Remove one member from the list and refresh the figures after a successful removal.
  const dropMember = (member) => {
    setRows((current) => current.filter((item) => item.id !== member.id));
    stats.refresh();
    show('success', messages.deleted(member));
  };

  // Remove the member of the open form; a refusal stays inside the form so it can be read next to the button.
  const deleteFromForm = async (member) => {
    const result = await formMutation.run(() => deleteAdminStaffMember({ id: member.id }));
    if (!result.ok) return;
    setForm(null);
    dropMember(member);
  };

  // Open the removal question of a row after closing the form and the other questions.
  const requestDelete = (member) => {
    closeQuestions();
    setForm(null);
    setDeleteId(member.id);
  };
  // Close the removal question.
  const cancelDelete = () => {
    deleteMutation.reset();
    setDeleteId(null);
  };
  // Remove the member once; a refusal such as the last active admin shows as the notice and closes the question.
  const confirmDelete = async (member) => {
    const result = await deleteMutation.run(() => deleteAdminStaffMember({ id: member.id }));
    setDeleteId(null);
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return;
    }
    dropMember(member);
  };

  // Send a new status with a single patch, replace the row by the answer and show the result.
  const changeStatus = async (mutation, member, status, successMessage) => {
    const result = await mutation.run(() => updateAdminStaffMember({ id: member.id, changes: { status } }));
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return false;
    }
    setRows((current) => replaceMember(current, result.value));
    stats.refresh();
    show('success', successMessage(result.value));
    return true;
  };

  // Send a member on leave, back to work or back to active at once.
  const startLeave = (member) => changeStatus(rowMutation, member, 'on_leave', messages.leaveOn);
  const endLeave = (member) => changeStatus(rowMutation, member, 'active', messages.leaveOff);
  const reinstate = (member) => changeStatus(rowMutation, member, 'active', messages.reinstated);

  // Open the suspend question after closing the form and the other question.
  const requestSuspend = (member) => {
    closeQuestions();
    setForm(null);
    setSuspendId(member.id);
  };
  // Close the suspend question.
  const cancelSuspend = () => {
    suspendMutation.reset();
    setSuspendId(null);
  };
  // Suspend the member once; a refusal such as the last active admin shows as the notice and closes the question.
  const confirmSuspend = async (member) => {
    await changeStatus(suspendMutation, member, 'suspended', messages.suspended);
    setSuspendId(null);
  };

  // Open the sign-in question after closing the form and the other question.
  const requestSignIn = (member) => {
    closeQuestions();
    setForm(null);
    setSignInId(member.id);
  };
  // Close the sign-in question.
  const cancelSignIn = () => {
    signInMutation.reset();
    setSignInId(null);
  };
  // Email the sign-in once; the sentence of the answer is the success notice and a refusal or an email error shows as the error notice.
  const confirmSignIn = async (member) => {
    const result = await signInMutation.run(() => sendAdminStaffSignIn({ id: member.id }));
    setSignInId(null);
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return;
    }
    show('success', messages.signInSent(result.value));
  };

  // Open the 2-step reset question after closing the form and the other questions.
  const requestResetTwoFactor = (member) => {
    closeQuestions();
    setForm(null);
    setResetTwoFactorId(member.id);
  };
  // Close the 2-step reset question.
  const cancelResetTwoFactor = () => {
    resetTwoFactorMutation.reset();
    setResetTwoFactorId(null);
  };
  // Reset the 2-step verification once; the sentence of the answer is the success notice and a refusal shows as the error notice.
  const confirmResetTwoFactor = async (member) => {
    const result = await resetTwoFactorMutation.run(() => resetAdminStaffTwoFactor({ id: member.id }));
    setResetTwoFactorId(null);
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return;
    }
    show('success', messages.twoFactorReset(result.value));
  };

  // Download the loaded roster as a CSV file.
  const exportRoster = () => {
    const lines = rows.map((member) => [member.fullName, member.email, member.phone, member.roleLabel, member.departmentLabel, formatShift(member), statuses[member.status]?.label ?? humanizeCode(member.status)]);
    downloadTextFile(header.exportFileName, buildCsv(header.exportHeader, lines));
  };

  // Role chips show the numbers of the statistics; the first chip shows the whole team.
  const counts = stats.data ? { all: stats.data.total, ...stats.data.byRole } : undefined;

  return {
    role,
    setRole,
    statusFilter,
    setStatusFilter,
    query,
    setQuery,
    counts,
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
    suspendId,
    suspendBusy: suspendMutation.busy,
    suspendError: suspendMutation.error,
    signInId,
    signInBusy: signInMutation.busy,
    signInError: signInMutation.error,
    resetTwoFactorId,
    resetTwoFactorBusy: resetTwoFactorMutation.busy,
    resetTwoFactorError: resetTwoFactorMutation.error,
    deleteId,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    isSelf,
    canSendSignIn: (member) => member.status !== 'suspended',
    openAdd,
    openEdit,
    closeForm,
    saveMember,
    startLeave,
    endLeave,
    reinstate,
    requestSuspend,
    cancelSuspend,
    confirmSuspend,
    requestSignIn,
    cancelSignIn,
    confirmSignIn,
    requestResetTwoFactor,
    cancelResetTwoFactor,
    confirmResetTwoFactor,
    deleteFromForm,
    requestDelete,
    cancelDelete,
    confirmDelete,
    exportRoster,
  };
}
