export type CategoryActionError =
  | "forbidden"
  | "validation"
  | "invalid_parent"
  | "nest_has_children"
  | "has_children"
  | "has_products"
  | "not_found"

export type CategoryActionResult =
  | { ok: true }
  | { ok: false; error: CategoryActionError }