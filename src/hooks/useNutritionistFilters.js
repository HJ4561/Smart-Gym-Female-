// Import React helpers.
import { useMemo, useState } from 'react';
// Import the API call, the texts and the shared hooks.
import { getNutritionists } from '../api/nutrition.api';
import { nutritionText } from '../data/member/nutrition';
import { useDebouncedValue } from './useDebouncedValue';
import { useRefreshableResource } from './useRefreshableResource';

// Own the search text, the specialty, the availability and the verified choice of the specialist directory.
// "specialists" is the whole directory; it feeds the specialty options, while the visible specialists come from a request that carries the search and the filters.
export function useNutritionistFilters(specialists) {
  // Search text typed by the member, selected specialty, availability and verified choice; an empty value means "no filter".
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [availability, setAvailability] = useState('');
  const [verified, setVerified] = useState('');
  const search = useDebouncedValue(query.trim(), nutritionText.directory.searchDelayMs);

  // Load the narrowed list; an unset filter is left out of the request and a changed filter cancels the older request.
  const list = useRefreshableResource(getNutritionists, {
    q: search || undefined,
    specialty: specialty || undefined,
    accepting: availability === 'accepting' || undefined,
    verified: verified === 'verified' || undefined,
  });

  // Every specialty of the directory once, whatever its capitalisation, in alphabetical order; the value is the text that is sent.
  const specialties = useMemo(() => {
    const unique = new Map();
    specialists.forEach((nutritionist) =>
      nutritionist.specialties.forEach((name) => unique.has(name.toLowerCase()) || unique.set(name.toLowerCase(), name)),
    );
    return [...unique.values()].sort((a, b) => a.localeCompare(b));
  }, [specialists]);

  // Expose the state and the result.
  return {
    query,
    setQuery,
    specialty,
    setSpecialty,
    availability,
    setAvailability,
    verified,
    setVerified,
    specialties,
    visible: list.data ?? [],
    loading: list.loading,
    error: list.error,
    reload: list.reload,
  };
}
