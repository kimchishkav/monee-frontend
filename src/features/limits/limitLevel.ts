import type { CategoryLimit } from "../../api/limitsApi";

/** "over": the limit is exceeded, "near": 80% or more is spent. */
export function limitLevel({ spent, amount }: CategoryLimit): "over" | "near" | "ok" {
  if (spent > amount) return "over";
  return spent >= amount * 0.8 ? "near" : "ok";
}
