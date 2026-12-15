// Import the generic loader and the API call.
import { useApiResource } from "./useApiResource";
import { getLatestBodyScan } from "../api/nutrition.api";

// Load the latest body composition scan of the member for the card of the nutrition page.
// A failure stays inside the card, so the specialists and the tracker keep working.
export function useLatestBodyScan() {
  return useApiResource(getLatestBodyScan);
}
