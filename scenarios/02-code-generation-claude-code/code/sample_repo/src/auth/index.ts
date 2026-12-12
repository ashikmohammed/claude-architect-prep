// Public API of the auth module. Scenario 2's migration keeps these signatures.
export type Session = { userId: string; expiresAt: number };

const sessions = new Map<string, Session>();

export function getSession(id: string): Session | undefined {
  const s = sessions.get(id);
  return s && s.expiresAt > Date.now() ? s : undefined;
}

export function createSession(userId: string): string {
  const id = Math.random().toString(36).slice(2);
  sessions.set(id, { userId, expiresAt: Date.now() + 3_600_000 });
  return id;
}
