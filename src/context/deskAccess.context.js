// Import the context factory.
import { createContext } from 'react';

// Shared state of the front desk: the keys of the modules the admin ticked and whether they are still loading.
export const DeskAccessContext = createContext({ modules: [], loading: true });
