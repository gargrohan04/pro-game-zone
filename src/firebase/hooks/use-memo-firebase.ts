
'use client';

import { useMemo, DependencyList } from 'react';

/**
 * A simple wrapper around useMemo to make it explicit when memoizing 
 * Firebase queries or references.
 */
export function useMemoFirebase<T>(factory: () => T, deps: DependencyList | undefined): T {
  return useMemo(factory, deps);
}
