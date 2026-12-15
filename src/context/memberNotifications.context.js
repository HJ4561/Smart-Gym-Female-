// Import the context factory.
import { createContext } from 'react';

// Context that shares the notifications of the signed-in member between the top bar bell and the notification centre.
export const MemberNotificationsContext = createContext(null);
