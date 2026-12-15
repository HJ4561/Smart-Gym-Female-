// Import React helpers.
import { useMemo, useState } from 'react';
// Import form tooling.
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
// Import the validation rules and the texts.
import { topUpSchema } from '../schemas/topUp.schema';
import { paymentsText } from '../data/member/payments';

// Blank value of the custom amount field.
const EMPTY_VALUES = { amount: '' };
// Preset that is chosen first when it fits into the free room.
const DEFAULT_PRESET = 100;

// Own the top-up controls of the locker credit card: the quick amounts, the custom amount and the free room.
// onStart receives { purpose: 'locker_topup', amount } when the member presses the top-up button.
// While enabled is false (locker credit is not open yet) the hook does nothing: no amount is chosen, no form is checked and onStart is never called.
export function useLockerTopUp({ balance, cap, onStart, enabled = false }) {
  // Whole riyals the locker can still take; never below zero.
  const room = Math.max(0, Math.floor(cap - balance));
  // The locker is full when not even one riyal fits.
  const full = room < 1;
  // Quick amounts that fit into the free room.
  const presets = useMemo(() => paymentsText.credit.presets.filter((preset) => preset <= room), [room]);
  // Preset chosen by the member; null until one is pressed.
  const [chosen, setChosen] = useState(null);

  // Create the form of the custom amount; it validates while the member types so the message shows at once.
  const form = useForm({ resolver: zodResolver(topUpSchema(room)), defaultValues: EMPTY_VALUES, mode: 'onTouched' });
  // Text typed into the custom field.
  const typed = (form.watch('amount') ?? '').trim();
  // Whether the typed text is a valid amount for the current room.
  const typedValid = typed !== '' && topUpSchema(room).safeParse({ amount: typed }).success;

  // The chosen preset, or the default one when none was chosen or the chosen one no longer fits.
  const activePreset = chosen !== null && presets.includes(chosen) ? chosen : presets.includes(DEFAULT_PRESET) ? DEFAULT_PRESET : (presets[0] ?? null);
  // A typed amount replaces the preset; an invalid typed amount leaves no amount at all.
  const amount = typed !== '' ? (typedValid ? Number(typed) : null) : activePreset;
  // The preset that looks selected: none while the member types a custom amount.
  const selected = typed !== '' ? null : activePreset;

  // Choose a quick amount and clear the custom field.
  const selectPreset = (value) => {
    if (!enabled) return;
    setChosen(value);
    form.reset(EMPTY_VALUES);
  };

  // Open the checkout for the current amount; a custom amount is validated first.
  const onSubmitCustom = async (event) => {
    // Keep the browser from reloading the page.
    event?.preventDefault?.();
    // Nothing happens while locker credit is closed, nothing can be added to a full locker, and no amount means nothing to pay.
    if (!enabled || full || amount === null) return;
    // A custom amount must pass the validation before the panel opens.
    if (typed !== '' && !(await form.trigger('amount'))) return;
    onStart({ purpose: 'locker_topup', amount });
  };

  // Expose the state and the actions.
  return { enabled, presets, selected, selectPreset, form, onSubmitCustom, room, full, amount };
}
