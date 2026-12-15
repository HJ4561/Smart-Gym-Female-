// Import the React helper that reads a context.
import { useContext } from 'react';
// Import the context created for the member area.
import { MemberNotificationsContext } from '../context/memberNotifications.context';

// Read the shared notifications; it must be used inside the member layout, which owns the provider.
export function useMemberNotifications() {
  // Read the current value of the context.
  const value = useContext(MemberNotificationsContext);
  // A missing provider is a programming error, so fail loudly with a clear message.
  if (!value) throw new Error('useMemberNotifications must be used inside MemberNotificationsProvider.');
  return value;
}
