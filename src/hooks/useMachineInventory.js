// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helpers, the texts and the shared hooks.
import { createAdminMachine, deleteAdminMachine, getAdminMachineCategories, getAdminMachineStats, getAdminMachines, regenerateAdminMachineQr, updateAdminMachine } from '../api/adminMachines.api';
import { buildMachineBody } from '../utils/buildAdminMachineModel';
import { buildMachineQrLink } from '../utils/buildMachineQrLink';
import { downloadMachineQrImage } from '../utils/downloadMachineQrImage';
import { adminMachinesText } from '../data/admin/machines';
import { useAdminMutation } from './useAdminMutation';
import { useActionNotice } from './useActionNotice';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';
import { useQrPrint } from './useQrPrint';
import { useAddressQuery, useApplyAddressQuery } from './useAddressQuery';

// Texts and options of the register.
const { filters, messages, table, qrDialog } = adminMachinesText;
// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Replace one machine of a list by its new version.
const replaceMachine = (list, updated) => list.map((item) => (item.id === updated.id ? updated : item));

// Own the machine register: status chip, category, search, browser page, the open form, the offline and new QR questions, the delete of a machine, the QR label dialog, copying and printing of labels and the result messages.
export function useMachineInventory() {
  // Selected chip, category and the typed search text; the search is sent after the delay.
  const [chip, setChip] = useState('all');
  const [category, setCategory] = useState('');
  const addressQuery = useAddressQuery();
  const [query, setQuery] = useState(addressQuery);
  useApplyAddressQuery(addressQuery, setQuery);
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The chip decides the status that is sent; the chip that shows everything sends none.
  const status = filters.find((filter) => filter.id === chip)?.status || undefined;

  // Load the list, the statistics and the categories; a changed filter cancels the older list request.
  const list = useRefreshableResource(getAdminMachines, { status, category: category || undefined, q: search || undefined });
  const stats = useRefreshableResource(getAdminMachineStats);
  const options = useRefreshableResource(getAdminMachineCategories);

  // Rows of the list; the replacement of one row after a write is the only copy that is kept besides the resource.
  const [rows, setRows] = useState([]);
  const [source, setSource] = useState(null);
  if (list.data !== source) {
    setSource(list.data);
    setRows(list.data ?? []);
  }

  // Browser page; it returns to the first page whenever the chip, the category or the search text changes.
  const [page, setPage] = useState(1);
  const pageKey = `${chip}|${category}|${search}`;
  const [lastPageKey, setLastPageKey] = useState(pageKey);
  if (pageKey !== lastPageKey) {
    setLastPageKey(pageKey);
    setPage(1);
  }
  const pageCount = Math.max(1, Math.ceil(rows.length / table.pageSize));
  const currentPage = Math.min(page, pageCount);
  const firstIndex = (currentPage - 1) * table.pageSize;
  const visible = rows.slice(firstIndex, firstIndex + table.pageSize);

  // Open form ({ mode, machine }) and the ids of the machines that wait for a question.
  const [form, setForm] = useState(null);
  const [offlineId, setOfflineId] = useState(null);
  const [qrId, setQrId] = useState(null);
  // The machine whose videos panel is open, or null.
  const [videosFor, setVideosFor] = useState(null);
  // The machine whose QR label dialog is open, or null.
  const [qrFor, setQrFor] = useState(null);
  // Result message of the last action and the labels that wait for printing.
  const { notice, show } = useActionNotice();
  const printer = useQrPrint();
  // One mutation per kind of control, so a form, a row action and a confirm step never block each other.
  const formMutation = useAdminMutation();
  const rowMutation = useAdminMutation();
  const offlineMutation = useAdminMutation();
  const qrMutation = useAdminMutation();
  const deleteMutation = useAdminMutation();

  // Close both questions.
  const closeQuestions = () => {
    offlineMutation.reset();
    qrMutation.reset();
    setOfflineId(null);
    setQrId(null);
  };
  // Open the form for a new machine.
  const openAdd = () => {
    formMutation.reset();
    deleteMutation.reset();
    closeQuestions();
    setForm({ mode: 'add', machine: null });
  };
  // Open the form for an existing machine.
  const openEdit = (machine) => {
    formMutation.reset();
    deleteMutation.reset();
    closeQuestions();
    setForm({ mode: 'edit', machine });
  };
  // Close the form without saving.
  const closeForm = () => {
    formMutation.reset();
    deleteMutation.reset();
    setForm(null);
  };

  // Open the videos panel of a machine; an open form closes first, so only one dialog is on screen.
  const openVideos = (machine) => {
    closeForm();
    setVideosFor(machine);
  };
  // Close the videos panel.
  const closeVideos = () => setVideosFor(null);

  // Open the QR label dialog of a machine that has a QR code.
  const openQrLabel = (machine) => setQrFor(machine);
  // Close the QR label dialog.
  const closeQrLabel = () => setQrFor(null);

  // Save the form: create a machine or send only the changed fields.
  const saveMachine = async ({ values }) => {
    const machine = form?.machine ?? null;
    const changes = machine ? buildMachineBody(values, machine) : null;
    // Nothing changed: no request and the panel closes.
    if (machine && Object.keys(changes).length === 0) {
      setForm(null);
      return;
    }
    const result = await formMutation.run(() => (machine ? updateAdminMachine({ id: machine.id, changes }) : createAdminMachine({ values })));
    if (!result.ok) return;
    // An edited machine replaces its row; a new machine appears after a quiet reload of the list.
    if (machine) setRows((current) => replaceMachine(current, result.value));
    else list.refresh();
    stats.refresh();
    setForm(null);
    show('success', machine ? messages.saved(result.value) : messages.created(result.value));
  };

  // Delete the machine of the open form; a refusal of the backend stays visible in the question of the form.
  const deleteMachine = async (machine) => {
    const result = await deleteMutation.run(() => deleteAdminMachine({ id: machine.id }));
    if (!result.ok) return;
    setRows((current) => current.filter((item) => item.id !== machine.id));
    stats.refresh();
    setForm(null);
    show('success', messages.deleted(machine));
  };

  // Bring a machine back online at once.
  const bringOnline = async (machine) => {
    const result = await rowMutation.run(() => updateAdminMachine({ id: machine.id, changes: { is_active: true } }));
    if (!result.ok) {
      if (result.error) show('error', result.error);
      return;
    }
    setRows((current) => replaceMachine(current, result.value));
    stats.refresh();
    show('success', messages.online(result.value));
  };

  // Open the offline question after closing the form and the other question.
  const requestOffline = (machine) => {
    closeQuestions();
    setForm(null);
    setOfflineId(machine.id);
  };
  // Close the offline question.
  const cancelOffline = () => {
    offlineMutation.reset();
    setOfflineId(null);
  };
  // Take the machine offline once; a refusal stays visible in the question.
  const confirmOffline = async (machine) => {
    const result = await offlineMutation.run(() => updateAdminMachine({ id: machine.id, changes: { is_active: false } }));
    if (!result.ok) return;
    setRows((current) => replaceMachine(current, result.value));
    setOfflineId(null);
    stats.refresh();
    show('success', messages.offline(result.value));
  };

  // Open the new QR question after closing the form and the other question.
  const requestQr = (machine) => {
    closeQuestions();
    setForm(null);
    setQrId(machine.id);
  };
  // Close the new QR question.
  const cancelQr = () => {
    qrMutation.reset();
    setQrId(null);
  };
  // Issue the new tag once; the answer carries the new tag and the old printed QR stops working.
  const confirmQr = async (machine) => {
    const result = await qrMutation.run(() => regenerateAdminMachineQr({ id: machine.id }));
    if (!result.ok) return;
    setRows((current) => replaceMachine(current, result.value));
    setQrId(null);
    stats.refresh();
    show('success', messages.newQr(result.value));
  };

  // Copy the QR code of a machine to the clipboard.
  const copyQr = async (machine) => {
    try {
      await navigator.clipboard.writeText(machine.qrCode);
      show('success', messages.copied(machine));
    } catch {
      show('error', messages.copyFailed);
    }
  };

  // Create a PNG image of the QR code of a machine and download it.
  const downloadQr = async (machine) => {
    try {
      await downloadMachineQrImage({ link: buildMachineQrLink(machine.qrCode), fileName: qrDialog.fileName(machine), width: qrDialog.imageWidth });
    } catch {
      show('error', messages.downloadFailed);
    }
  };

  // Leave the QR label dialog and ask whether a new QR code should be issued for the machine.
  const requestQrFromDialog = (machine) => {
    setQrFor(null);
    requestQr(machine);
  };

  // Print the label of one machine.
  const printOne = (machine) => printer.print([machine]);

  // Print the labels of every machine with a QR code in the loaded list (all pages), or report that there is nothing to print.
  const printAll = () => {
    const printable = rows.filter((machine) => machine.qrCode);
    if (printable.length === 0) {
      show('info', messages.printNothing);
      return;
    }
    show('info', messages.printStarted(printable.length));
    printer.print(printable);
  };

  return {
    chip,
    setChip,
    category,
    setCategory,
    query,
    setQuery,
    categories: options.data?.categories ?? [],
    muscles: options.data?.muscles ?? [],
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
    offlineId,
    offlineBusy: offlineMutation.busy,
    offlineError: offlineMutation.error,
    qrId,
    qrBusy: qrMutation.busy,
    qrError: qrMutation.error,
    openAdd,
    openEdit,
    videosFor,
    openVideos,
    closeVideos,
    qrFor,
    openQrLabel,
    closeQrLabel,
    downloadQr,
    requestQrFromDialog,
    deleteBusy: deleteMutation.busy,
    deleteError: deleteMutation.error,
    deleteMachine,
    closeForm,
    saveMachine,
    bringOnline,
    requestOffline,
    cancelOffline,
    confirmOffline,
    requestQr,
    cancelQr,
    confirmQr,
    copyQr,
    printOne,
    printAll,
    printQueue: printer.queue,
  };
}
