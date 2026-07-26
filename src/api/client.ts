import { useNetworkStore } from '../store/networkStore';
import { networkConfig } from './config';

export type ApiErrorCode = 'OFFLINE' | 'NOT_FOUND' | 'UNAUTHORIZED' | 'VALIDATION' | 'SERVER';

export class ApiError extends Error {
  code: ApiErrorCode;
  constructor(code: ApiErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = 'ApiError';
  }
}

function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(() => resolve(), ms));
}

function randomDelayMs() {
  const { delayMsMin, delayMsMax } = networkConfig;
  return delayMsMin + Math.random() * (delayMsMax - delayMsMin);
}

type SimulateOptions = {
  /** Skip the random transient-failure roll — use for reads that should stay stable in demos. */
  skipRandomFailure?: boolean;
};

/**
 * Wraps every mock endpoint: simulates network latency, respects the simulated-offline
 * toggle, and occasionally throws a transient error so screens exercise real error states.
 * Swapping the mock implementations for real `fetch` calls later is a one-file change per
 * domain (auth.ts, courses.ts, ...) — call sites and this simulation wrapper stay put.
 */
export async function simulate<T>(factory: () => T, options: SimulateOptions = {}): Promise<T> {
  await delay(randomDelayMs());

  if (useNetworkStore.getState().isOffline) {
    throw new ApiError('OFFLINE', 'You appear to be offline. Check your connection and try again.');
  }

  if (!options.skipRandomFailure && Math.random() < networkConfig.randomFailureRate) {
    throw new ApiError('SERVER', 'Something went wrong on our end. Please try again.');
  }

  return factory();
}

/** Retries a mock call with backoff — used for actions worth auto-retrying (reads, not mutations). */
export async function withRetry<T>(fn: () => Promise<T>, attempts = networkConfig.retry.attempts): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError && error.code === 'OFFLINE') throw error;
      if (attempt < attempts) await delay(networkConfig.retry.backoffMs * (attempt + 1));
    }
  }
  throw lastError;
}
