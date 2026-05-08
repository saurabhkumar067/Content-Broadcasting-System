'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

/**
 * Generic async hook for API calls with loading/error/data states.
 */
export function useAsync(asyncFn, deps = [], { immediate = true } = {}) {
  const [state, setState] = useState({ data: null, loading: immediate, error: null });
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(async (...args) => {
    if (mountedRef.current) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await asyncFn(...args);
      if (mountedRef.current) setState({ data, loading: false, error: null });
      return data;
    } catch (err) {
      if (mountedRef.current) setState({ data: null, loading: false, error: err.message || 'An error occurred.' });
      throw err;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (immediate) execute();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [execute]);

  return { ...state, execute };
}

/**
 * Hook for mutations (create/update/delete) – no automatic execution.
 */
export function useMutation(asyncFn) {
  const [state, setState] = useState({ loading: false, error: null, success: false });

  const mutate = useCallback(async (...args) => {
    setState({ loading: true, error: null, success: false });
    try {
      const result = await asyncFn(...args);
      setState({ loading: false, error: null, success: true });
      return result;
    } catch (err) {
      setState({ loading: false, error: err.message || 'An error occurred.', success: false });
      throw err;
    }
  }, [asyncFn]);

  const reset = useCallback(() => setState({ loading: false, error: null, success: false }), []);

  return { ...state, mutate, reset };
}
