import { useEffect, useState } from 'react';
import { loadScentoProfile, type ScentoProfile } from '../data/scento';
import type { Fragrance } from '../types/fragrance';

/**
 * Description and notes from Scento. Undefined while loading, null when Scento
 * has none and our own copy is used.
 */
export function useScentProfile(fragrance: Fragrance) {
  const [result, setResult] = useState<{ id: string; profile: ScentoProfile | null } | null>(null);

  useEffect(() => {
    let current = true;
    void loadScentoProfile(fragrance).then((profile) => {
      if (current) setResult({ id: fragrance.id, profile });
    });
    return () => {
      current = false;
    };
  }, [fragrance]);

  // A result for the previous perfume counts as still loading.
  return result?.id === fragrance.id ? result.profile : undefined;
}
