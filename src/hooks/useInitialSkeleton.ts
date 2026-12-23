import { useEffect, useState } from 'react';

/**
 * Shows a brief skeleton loader on initial screen mount so transitions feel
 * smooth and intentional without jarring layout jumps.
 */
export function useInitialSkeleton(delayMs = 260) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  return loading;
}
