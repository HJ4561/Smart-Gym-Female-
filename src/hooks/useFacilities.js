// Import React helper.
import { useMemo } from 'react';
// Import the generic loader, the API call and the model builder.
import { useApiResource } from './useApiResource';
import { getFacilities } from '../api/facilities.api';
import { buildPublicFacilities } from '../utils/buildPublicFacilityModel';

// Load the facilities of the studio and return them shaped for the facility cards.
export function useFacilities() {
  // Load the raw answer of the backend.
  const { data: answer, loading, error, reload } = useApiResource(getFacilities);
  // Shape the list once per answer so the list does not change on every render.
  const data = useMemo(() => buildPublicFacilities(answer), [answer]);
  return { data, loading, error, reload };
}
