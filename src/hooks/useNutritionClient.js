// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helper, the texts and the shared hooks.
import { createNutritionScan, getNutritionClient, updateNutritionPlan } from '../api/nutritionPortal.api';
import { buildPlanBody } from '../utils/buildAdminNutritionPlanModel';
import { nutritionClientsText } from '../data/nutritionPortal/clients';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the messages after an action.
const { messages } = nutritionClientsText.detail;

// Own the page of one client: the loaded client, the plan that is being adjusted, the scan form and the result messages.
// Both actions reach the member at once, so the page reloads quietly after each of them.
export function useNutritionClient(memberId) {
  const client = useRefreshableResource(getNutritionClient, { memberId });
  const { notice, show } = useActionNotice();
  // The plan whose dialog is open and whether the scan form is open; each has its own mutation, so one never blocks the other.
  const [editing, setEditing] = useState(null);
  const [scanning, setScanning] = useState(false);
  const planMutation = useAdminMutation();
  const scanMutation = useAdminMutation();

  // Open the plan dialog; an older refusal is forgotten.
  const openPlan = (plan) => {
    planMutation.reset();
    setEditing(plan);
  };
  // Close the plan dialog without saving.
  const closePlan = () => {
    planMutation.reset();
    setEditing(null);
  };
  // Send the changed fields of the plan; a plan without changes only closes the dialog.
  const savePlan = async ({ values }) => {
    const changes = buildPlanBody(values, editing);
    if (Object.keys(changes).length === 0) {
      closePlan();
      return;
    }
    const result = await planMutation.run(() => updateNutritionPlan({ id: editing.id, changes }));
    if (result.ok) {
      setEditing(null);
      show('success', messages.planSaved);
      client.refresh();
    }
  };

  // Open the scan form; an older refusal is forgotten.
  const openScan = () => {
    scanMutation.reset();
    setScanning(true);
  };
  // Close the scan form without saving.
  const closeScan = () => {
    scanMutation.reset();
    setScanning(false);
  };
  // Record the scan of the client.
  const saveScan = async ({ values }) => {
    const result = await scanMutation.run(() => createNutritionScan({ memberId, values }));
    if (result.ok) {
      setScanning(false);
      show('success', messages.scanSaved);
      client.refresh();
    }
  };

  return { client, notice, editing, openPlan, closePlan, savePlan, planMutation, scanning, openScan, closeScan, saveScan, scanMutation };
}
