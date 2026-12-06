import "server-only"

import { prisma } from "@/shared/server/db/prisma"

export async function getCategories() {
  const rows = await prisma.category.findMany({
    where: { parentId: null },
    orderBy: { sortOrder: "asc" },
    select: { id: true, slug: true, name: true, imageUrl: true },
  })

  return rows
}

export async function getCategoryOptions() {
  const rows = await prisma.category.findMany({
    select: { id: true, name: true, parent: { select: { name: true } } },
  })

  return rows
    .map((c) => ({
      id: c.id,
      label: c.parent ? `${c.parent.name} / ${c.name}` : c.name,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, "ru"))
}
