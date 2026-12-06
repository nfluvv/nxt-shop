export type DeliveryActionError =
  "forbidden" | "validation" | "not_found" | "last_active" | "has_orders"

export type DeliveryActionResult =
  { ok: true } | { ok: false; error: DeliveryActionError }
