// Import the loader with a quiet refresh and the API call.
import { useRefreshableResource } from './useRefreshableResource';
import { getProducts } from '../api/shop.api';

// Load the products of the shop page; the quiet refresh lets the page update stock figures without a loading flash.
export function useProducts() {
  return useRefreshableResource(getProducts);
}
