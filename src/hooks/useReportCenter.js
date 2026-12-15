// Import React helpers.
import { useCallback, useRef, useState } from 'react';
// Import the API calls, texts, helpers and shared hooks.
import { deleteReport, downloadStoredReport, generateReport, getAdminReports } from '../api/adminReports.api';
import { adminReportsText } from '../data/admin/reports';
import { getReportErrorMessage, isWithinTwoYears } from '../utils/buildReportsModel';
import { getPresetRange, toIsoDate } from '../utils/reportPeriods';
import { useActionNotice } from './useActionNotice';

// Texts of the report center.
const { messages } = adminReportsText;

// Check a period before any request is sent and return the message of the first problem, or an empty text when it is fine.
function checkPeriod(range) {
  if (!range.from || !range.to) return messages.missingPeriod;
  if (range.from > range.to) return messages.invalidPeriod;
  if (range.to > toIsoDate(new Date())) return messages.futurePeriod;
  if (!isWithinTwoYears(range.from, range.to)) return messages.twoYearLimit;
  return '';
}

// Own the report center: the chosen period, the templates, the archive, the action that is running and the result messages.
export function useReportCenter(initial) {
  // Preset that is highlighted, and the two dates typed in the fields.
  const [preset, setPreset] = useState('month');
  const [range, setRange] = useState(() => getPresetRange('month'));
  // Period that every report uses; it only changes when a preset is chosen or "Apply" is pressed.
  const [applied, setApplied] = useState(() => getPresetRange('month'));
  // Templates and archive, loaded from the backend.
  const [templates, setTemplates] = useState(initial.templates);
  const [history, setHistory] = useState(initial.history);
  // Template key or report id of the action that is running, or an empty text.
  const [preparing, setPreparing] = useState('');
  // True while the archive is being reloaded.
  const [refreshing, setRefreshing] = useState(false);
  // Report id whose delete button asks for a second press, or an empty text.
  const [confirmDeleteId, setConfirmDeleteId] = useState('');
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // Synchronous guard, so a double press sends exactly one request.
  const busyRef = useRef(false);

  // Choose a period preset; the dates and the applied period follow at once. "Custom" keeps the dates that are typed.
  const choosePreset = (presetId) => {
    setPreset(presetId);
    if (presetId === 'custom') return;
    const next = getPresetRange(presetId);
    setRange(next);
    setApplied(next);
  };

  // Change one of the two dates; typing a date turns the preset into "Custom".
  const changeDate = (field, value) => {
    setPreset('custom');
    setRange((current) => ({ ...current, [field]: value }));
  };

  // Check the typed dates and use them for every report.
  const applyRange = () => {
    const problem = checkPeriod(range);
    if (problem) {
      show('error', problem);
      return;
    }
    setApplied(range);
    show('info', messages.periodApplied);
  };

  // Reload the templates and the archive without a loading state; a failure keeps the lists as they are.
  const refreshArchive = useCallback(async () => {
    setRefreshing(true);
    try {
      const fresh = await getAdminReports();
      setTemplates(fresh.templates);
      setHistory(fresh.history);
    } catch {
      // The lists on screen stay valid, so a failed quiet reload needs no message.
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Run one action at a time: the guard is set before anything else, and the busy marker is always cleared at the end.
  const runExclusive = async (marker, task) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setPreparing(marker);
    try {
      await task();
    } finally {
      busyRef.current = false;
      setPreparing('');
    }
  };

  // Create a report for the applied period, download the stored file and refresh the archive quietly.
  const generate = (templateKey) =>
    runExclusive(templateKey, async () => {
      const problem = checkPeriod(applied);
      if (problem) {
        show('error', problem);
        return;
      }
      try {
        const record = await generateReport({ key: templateKey, start: applied.from, end: applied.to });
        await downloadStoredReport(record);
        show('success', messages.downloaded(record.name, record.rowCount));
        await refreshArchive();
      } catch (error) {
        show('error', getReportErrorMessage(error, messages.error));
      }
    });

  // Download a stored report again; a 404 shows the sentence of the backend.
  const redownload = (record) =>
    runExclusive(record.id, async () => {
      try {
        await downloadStoredReport(record);
        show('success', messages.downloaded(record.name, record.rowCount));
      } catch (error) {
        show('error', getReportErrorMessage(error, messages.error));
      }
    });

  // Ask for the confirmation of a delete, or cancel it.
  const askDelete = (record) => setConfirmDeleteId(record.id);
  const keepReport = () => setConfirmDeleteId('');

  // Delete a stored report after the second press, then refresh the archive quietly.
  const confirmDelete = (record) =>
    runExclusive(record.id, async () => {
      try {
        await deleteReport(record);
        setConfirmDeleteId('');
        show('success', messages.deleted(record.name));
        await refreshArchive();
      } catch (error) {
        show('error', getReportErrorMessage(error, messages.error));
      }
    });

  return { preset, choosePreset, range, changeDate, applyRange, applied, templates, history, preparing, refreshing, confirmDeleteId, notice, generate, redownload, askDelete, keepReport, confirmDelete, refreshArchive };
}
