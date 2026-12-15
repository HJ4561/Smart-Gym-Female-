// Import the generic loader and the API call.
import { useApiResource } from './useApiResource';
import { getAdminFinanceReport } from '../api/adminFinance.api';

// Load the finance report of a period; it is loaded again, with the loading state, whenever the period changes.
export function useFinanceReport(range) {
  return useApiResource(getAdminFinanceReport, { range });
}
