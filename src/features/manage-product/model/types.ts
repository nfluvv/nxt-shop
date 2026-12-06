export type ProductActionError =
  | "forbidden"
  | "validation"
  | "invalid_category"
  | "not_found"
  | "conflict"

export type ProductActionResult =
  | { ok: true; id: string }
  | { ok: false; error: ProductActionError }
