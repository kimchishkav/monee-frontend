import type { Account } from "../../types/models";

/** The account a form starts with: the default one if it is offered, else the first. */
export function preferredAccountId(accounts: Account[]): number | undefined {
  return (accounts.find((a) => a.isDefault) ?? accounts[0])?.id;
}
