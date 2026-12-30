// Shared async lifecycle hook with synchronous duplicate-submission guard.
// Keeps UI states consistent across idle / loading / success / error.

import { useState, useRef, useCallback } from 'react';
import { isAbortError, normalizeError } from '../domain/errors.js';

export default function useAsyncStatus(initialStatus = 'idle') {
  const [status, setStatus] = useState(initialStatus);
  const [error, setError] = useState(null);
  const inFlightRef = useRef(false);

  const run = useCallback(async (task, { onSuccess, onError } = {}) => {
    if (inFlightRef.current) return { skipped: true };
    inFlightRef.current = true;
    setStatus('loading');
    setError(null);
    try {
      const result = await task();
      setStatus('success');
      onSuccess?.(result);
      return { ok: true, result };
    } catch (rawError) {
      if (isAbortError(rawError)) {
        setStatus('idle');
        return { aborted: true };
      }
      const normalized = normalizeError(rawError);
      setStatus('error');
      setError(normalized);
      onError?.(normalized);
      return { ok: false, error: normalized };
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
  }, []);

  return {
    status,
    error,
    setStatus,
    isLoading: status === 'loading',
    isSuccess: status === 'success',
    isError: status === 'error',
    run,
    reset,
  };
}
