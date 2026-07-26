/** Centralized mock-network tuning — no magic numbers scattered across api/*.ts. */
export const networkConfig = {
  delayMsMin: 300,
  delayMsMax: 1200,
  /** Probability (0..1) a call fails with a transient error, simulating flaky networks. */
  randomFailureRate: 0.04,
  retry: {
    attempts: 2,
    backoffMs: 400,
  },
  paginationPageSize: 10,
};
