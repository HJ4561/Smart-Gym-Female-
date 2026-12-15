// Import the loader with a quiet refresh and the API call.
import { useRefreshableResource } from './useRefreshableResource';
import { getOrders } from '../api/shop.api';

// Load the orders of the member; the data is a list of orders and refresh reloads it without a loading flash.
export function useMemberOrders() {
  return useRefreshableResource(getOrders);
}
