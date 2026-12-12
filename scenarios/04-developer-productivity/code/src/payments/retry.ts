// Sample code for the lab: retry settings for each kind of charge.
import { withRetry } from "../http/retry_policy";

export const cardPolicy = {
  maxAttempts: 3,
  backoffMs: 200,
};

export const walletPolicy = {
  maxAttempts: 3,
  backoffMs: 500,
};

export const bankPolicy = {
  maxAttempts: 3,
  backoffMs: 1000,
};

// PAY-142: 3DS charges keep retrying until the 30s timeout.
export const threeDsPolicy = {
  maxAttempts: 3,
  backoffMs: 300,
  untilTimeout: true, // bug: makes withRetry ignore maxAttempts
};

export function chargeWithRetry<T>(policy: typeof cardPolicy, fn: () => Promise<T>) {
  return withRetry(fn, policy);
}
