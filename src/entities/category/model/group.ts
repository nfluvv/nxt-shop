import type { AdminCategory, AdminCategoryNode } from "./types"

export function groupCategories(rows: AdminCategory[]): AdminCategoryNode[] {
  return rows
    .filter((r) => !r.parentId)
    .map((root) => ({
      ...root,
      children: rows.filter((c) => c.parentId === root.id),
    }))
}
