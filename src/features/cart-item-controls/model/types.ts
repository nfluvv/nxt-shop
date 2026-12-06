export type CartActionResult =
  { ok: true } | { ok: false; error: "unauthorized" | "not_found" }
