// Sample code for the lab: the entry point for card charges.
import { cardPolicy, threeDsPolicy, chargeWithRetry } from "./retry";

export async function charge(amountCents: number, needs3ds: boolean, send: () => Promise<string>) {
  const policy = needs3ds ? threeDsPolicy : cardPolicy;
  return chargeWithRetry(policy, send);
}
