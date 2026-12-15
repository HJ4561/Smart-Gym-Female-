// Import React helpers.
import { useCallback, useEffect, useRef, useState } from 'react';
// Import the API calls and the helper that describes a failed request.
import { deleteAdminMember, runAdminMemberAction, updateAdminMember } from '../api/adminMembers.api';
import { describeApiError } from '../utils/describeApiError';

// State of a member action that is not running and has no error.
const IDLE = { busyKind: '', error: '', fieldErrors: {} };

// Run one action at a time for one member (extend, freeze, unfreeze, message, reset_password, deactivate, reactivate, edit or delete).
// "member" is an object with the identifier of the member, or null while no member is chosen.
// "onSuccess" receives { kind, member, values, row, result } after a successful action; "row" is the updated member row, or null for an edit or a delete, and "result" is the answer of a delete.
export function useMemberActions(member, { onSuccess } = {}) {
  // Kind of the running action, the sentence of the last refusal and the messages of single fields.
  const [state, setState] = useState(IDLE);
  // True while a request runs; it blocks a second press before the next render.
  const runningRef = useRef(false);
  // Latest success handler, so the run function can stay stable.
  const successRef = useRef(onSuccess);
  // Whether the component is still mounted, so a late answer never changes the state.
  const mountedRef = useRef(true);

  useEffect(() => {
    successRef.current = onSuccess;
  });
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Run the action; the result is true when it succeeded.
  const run = useCallback(
    async (kind, values = {}) => {
      if (!member || runningRef.current) return false;
      runningRef.current = true;
      setState({ busyKind: kind, error: '', fieldErrors: {} });
      try {
        let row = null;
        let result = null;
        if (kind === 'delete') result = await deleteAdminMember({ id: member.id });
        else if (kind === 'edit') await updateAdminMember({ id: member.id, firstName: values.firstName, lastName: values.lastName, phone: values.phone });
        else row = await runAdminMemberAction({ id: member.id, action: kind, values });
        if (mountedRef.current) setState(IDLE);
        successRef.current?.({ kind, member, values, row, result });
        return true;
      } catch (error) {
        if (error?.name === 'AbortError') return false;
        if (mountedRef.current) setState({ busyKind: '', ...describeApiError(error) });
        return false;
      } finally {
        runningRef.current = false;
      }
    },
    [member],
  );

  // Forget the last refusal, for example when another panel opens.
  const reset = useCallback(() => setState(IDLE), []);

  return { run, reset, busyKind: state.busyKind, error: state.error, fieldErrors: state.fieldErrors };
}
