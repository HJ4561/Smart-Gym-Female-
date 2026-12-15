// Import React helpers.
import { useState } from 'react';
// Import the API calls, the model helper, the texts and the shared hooks.
import { getNutritionProfile, updateNutritionProfile, uploadNutritionPhoto } from '../api/nutritionPortal.api';
import { buildProfileChanges } from '../utils/buildNutritionPortalModel';
import { nutritionProfileText } from '../data/nutritionPortal/profile';
import { useActionNotice } from './useActionNotice';
import { useAdminMutation } from './useAdminMutation';
import { useRefreshableResource } from './useRefreshableResource';

// Texts of the messages after an action.
const { form: text } = nutritionProfileText;

// Own the profile page: the loaded profile, the switch for taking new clients and the submission of the public profile with the photo.
// The switch applies at once; the other fields and the photo go to an administrator, so the page keeps showing the live profile.
export function useNutritionProfile() {
  const resource = useRefreshableResource(getNutritionProfile);
  const { notice, show } = useActionNotice();
  const saveMutation = useAdminMutation();
  const acceptingMutation = useAdminMutation();

  // Change whether new clients are taken; the answer is applied at once and the profile reloads quietly.
  const setAccepting = async (accepting) => {
    const result = await acceptingMutation.run(() => updateNutritionProfile({ changes: { is_accepting_clients: accepting } }));
    if (result.ok) {
      show('success', accepting ? text.acceptingOn : text.acceptingOff);
      resource.refresh();
    }
  };

  // Send the changed fields and the chosen photo for approval; nothing is sent when nothing changed.
  // The result tells the form whether to clear its photo choice.
  const submit = async ({ values, file }) => {
    const profile = resource.data?.profile;
    const changes = profile ? buildProfileChanges(values, profile) : {};
    if (Object.keys(changes).length === 0 && !file) {
      show('info', text.nothingChanged);
      return false;
    }
    const result = await saveMutation.run(async () => {
      const answers = [];
      if (Object.keys(changes).length) answers.push(await updateNutritionProfile({ changes }));
      if (file) answers.push(await uploadNutritionPhoto({ file }));
      return answers;
    });
    if (!result.ok) return false;
    show('success', result.value.map((answer) => answer.notice).find(Boolean) || text.sent);
    resource.refresh();
    return true;
  };

  return { resource, notice, submit, saveMutation, setAccepting, acceptingMutation };
}
