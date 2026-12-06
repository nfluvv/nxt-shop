export type OrderActionResult =
  | { ok: true }
  | { ok: false; error: "forbidden" | "invalid_transition" }