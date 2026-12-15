// Import React helpers.
import { useMemo, useRef, useState } from 'react';
// Import the API calls, texts and shared hooks.
import { createAdminPlan, deleteAdminPlan, updateAdminPlan } from '../api/adminPlans.api';
import { ApiError } from '../api/httpClient';
import { adminPlansText } from '../data/admin/plans';
import { getPlanChanges } from '../utils/buildAdminPlanModel';
import { useActionNotice } from './useActionNotice';

// Texts of the catalog.
const { messages } = adminPlansText;
// Map the field names of the backend to the field names of the plan form.
const FIELD_MAP = { name: 'code', display_name: 'displayName', description: 'description', price_monthly: 'monthly', price_annual: 'yearly', session_limit_minutes: 'sessionLimit', video_access: 'videoAccess', features: 'features' };

// Take the first message of a backend field error, which is an array of messages or a single text.
const firstMessage = (value) => (Array.isArray(value) ? String(value[0] ?? '') : String(value ?? ''));

// Own the plan catalog: the plans, the form that is open, saving, creating, showing and hiding, and the result messages.
export function usePlanCatalog(initialPlans) {
  // Plans of the catalog; the plan that the backend returns replaces the old one.
  const [plans, setPlans] = useState(initialPlans);
  // Identifier of the plan whose form is open, "new" for the create form, or an empty text.
  const [editingId, setEditingId] = useState('');
  // Identifier of the plan that is being saved or hidden, "new" while a plan is created, or an empty text.
  const [busyId, setBusyId] = useState('');
  // Messages of single fields of the open form, keyed by the form field.
  const [fieldErrors, setFieldErrors] = useState({});
  // Sentence that explains why the open plan could not be deleted; it is shown inside the open form.
  const [deleteError, setDeleteError] = useState('');
  // Result message of the last action.
  const { notice, show } = useActionNotice();
  // Blocks a second request before the next render.
  const runningRef = useRef(false);

  // Figures of the statistic tiles.
  const summary = useMemo(() => {
    const visible = plans.filter((plan) => plan.visible);
    const cheapest = visible.reduce((best, plan) => (!best || plan.monthly < best.monthly ? plan : best), null);
    return {
      visibleCount: visible.length,
      totalCount: plans.length,
      visiblePercent: plans.length ? Math.round((visible.length / plans.length) * 100) : 0,
      signups: plans.reduce((sum, plan) => sum + plan.signups, 0),
      cheapest,
      hiddenCount: plans.length - visible.length,
    };
  }, [plans]);

  // Open or close a form; the messages of the previous form are dropped.
  const openForm = (id) => {
    setFieldErrors({});
    setDeleteError('');
    setEditingId(id);
  };

  // Run one request at a time and report a refusal: the field messages go under their fields and the sentence goes to the notice.
  const runExclusive = async (id, task) => {
    if (runningRef.current) return false;
    runningRef.current = true;
    setBusyId(id);
    setFieldErrors({});
    try {
      await task();
      return true;
    } catch (error) {
      if (error?.name === 'AbortError') return false;
      if (error instanceof ApiError) {
        const found = {};
        const leftovers = [];
        Object.entries(error.fieldErrors ?? {}).forEach(([key, value]) => {
          if (FIELD_MAP[key]) found[FIELD_MAP[key]] = firstMessage(value);
          else leftovers.push(firstMessage(value));
        });
        setFieldErrors(found);
        show('error', error.detail || leftovers.filter(Boolean).join(' ') || (Object.keys(found).length ? messages.fixFields : error.message));
      } else {
        show('error', messages.error);
      }
      return false;
    } finally {
      runningRef.current = false;
      setBusyId('');
    }
  };

  // Replace one plan in the catalog with the plan that the backend returned.
  const replacePlan = (updated) => setPlans((current) => current.map((plan) => (plan.id === updated.id ? updated : plan)));

  // Save the changes of the plan that is being edited; nothing is sent when nothing changed.
  const save = async (plan, values) => {
    const changes = getPlanChanges(plan, values);
    if (Object.keys(changes).length === 0) {
      openForm('');
      show('info', messages.unchanged);
      return true;
    }
    return runExclusive(plan.id, async () => {
      const updated = await updateAdminPlan({ id: plan.id, changes });
      replacePlan(updated);
      setEditingId('');
      show('success', messages.saved(updated));
    });
  };

  // Create a plan from the values of the new plan form and put it at the end of the catalog.
  const create = (values) =>
    runExclusive('new', async () => {
      const created = await createAdminPlan({ values });
      setPlans((current) => [...current, created]);
      setEditingId('');
      show('success', messages.created(created));
    });

  // Show a hidden plan or hide a visible one; the last visible plan cannot be hidden and nothing is sent in that case.
  const toggleVisible = async (plan) => {
    if (plan.visible && summary.visibleCount === 1) {
      show('error', messages.lastVisible);
      return false;
    }
    return runExclusive(plan.id, async () => {
      const updated = await updateAdminPlan({ id: plan.id, changes: { visible: !plan.visible } });
      replacePlan(updated);
      show('success', updated.visible ? messages.shown(updated) : messages.hidden(updated));
    });
  };

  // Delete a plan; the last visible plan stays, and a refusal of the backend (for example a plan with signups) is explained inside the open form.
  const remove = async (plan) => {
    if (plan.visible && summary.visibleCount === 1) {
      setDeleteError(messages.lastVisible);
      return false;
    }
    if (runningRef.current) return false;
    runningRef.current = true;
    setBusyId(plan.id);
    setDeleteError('');
    try {
      await deleteAdminPlan({ id: plan.id });
      setPlans((current) => current.filter((item) => item.id !== plan.id));
      setEditingId('');
      show('success', messages.deleted(plan));
      return true;
    } catch (error) {
      if (error?.name === 'AbortError') return false;
      setDeleteError(error instanceof ApiError ? error.detail || error.message || messages.error : messages.error);
      return false;
    } finally {
      runningRef.current = false;
      setBusyId('');
    }
  };

  return { plans, summary, editingId, openForm, busyId, fieldErrors, deleteError, notice, save, create, remove, toggleVisible };
}
