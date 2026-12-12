import { getSession } from "../auth";

export function me(sessionId: string) {
  const s = getSession(sessionId);
  return s ? { status: 200, body: { userId: s.userId } } : { status: 401, body: null };
}
