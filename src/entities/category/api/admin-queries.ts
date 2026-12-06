import "server-only"

import { prisma } from "@/shared/server/db/prisma"
import type { AdminCategory } from "../model/types"

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const rows = await prisma.category.findMany({
    // тот же порядок использует moveCategory
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      slug: true,
      name: true,
      imageUrl: true,
      parentId: true,
      _count: { select: { products: true, children: true } },
    },
  })

  return rows.map(({ _count, ...c }) => ({
    ...c,
    productsCount: _count.products,
    childrenCount: _count.children,
  }))
}
