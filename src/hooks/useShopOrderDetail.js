// Import the API call and the shared loading hook.
import { getAdminShopOrder } from '../api/adminShopOrders.api';
import { useApiResource } from './useApiResource';

// Load the detail of one order once and offer a reload for the retry button.
export function useShopOrderDetail(number) {
  return useApiResource(getAdminShopOrder, { number });
}
