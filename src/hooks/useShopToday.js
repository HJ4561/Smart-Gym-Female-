// Import the API call and the resource hook.
import { getAdminShopStats } from '../api/adminShopProducts.api';
import { useRefreshableResource } from './useRefreshableResource';

// Load the figures of the shop and keep them fresh: the page can refresh them quietly without hiding the numbers that are already shown.
export function useShopToday() {
  return useRefreshableResource(getAdminShopStats);
}
