// Sample code for the lab: the shared retry helper.
export interface RetryPolicy {
  maxAttempts: number;
  backoffMs: number;
  untilTimeout?: boolean;
}

export async function withRetry<T>(fn: () => Promise<T>, policy: RetryPolicy): Promise<T> {
  const started = Date.now();
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const outOfAttempts = !policy.untilTimeout && attempt >= policy.maxAttempts;
      if (outOfAttempts || Date.now() - started > 30_000) throw err;
      await new Promise((r) => setTimeout(r, policy.backoffMs * attempt));
    }
  }
}
