// Import React helpers.
import { useState } from 'react';
// Import the API call, the texts and the shared hooks.
import { getNutritionClients } from '../api/nutritionPortal.api';
import { nutritionClientsText } from '../data/nutritionPortal/clients';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Delay in milliseconds between the last key press in the search field and the request.
const SEARCH_DELAY = 400;

// Own the list of clients: the typed search text and the clients of the chosen status tab.
// The status comes from the caller so the page can keep it in the address.
export function useNutritionClients(tabId) {
  // The typed search text; the search is sent after the delay.
  const [query, setQuery] = useState('');
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY);
  // The tab decides the status that is sent to the backend; an unknown tab lists every client.
  const status = nutritionClientsText.tabs.items.find((tab) => tab.id === tabId)?.status;
  const list = useRefreshableResource(getNutritionClients, { status, q: search || undefined });
  return { query, setQuery, clients: list.data ?? [], loading: list.loading, error: list.error, reload: list.reload };
}
