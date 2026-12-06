"use server"

import { prisma } from "@/shared/server/db/prisma"
import { fail, ok } from "@/shared/server/lib/action-result"
import { moveSchema } from "../model/schema"
import { requireAdmin } from "@/entities/user/api/require-admin"
import { CategoryActionResult } from "../model/types"

export async function moveCategory(
  input: unknown
): Promise<CategoryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id, direction } = moveSchema.parse(input)

  const category = await prisma.category.findUnique({
    where: { id },
    select: { parentId: true },
  })
  if (!category) return fail("not_found")

  const siblings = await prisma.category.findMany({
    where: { parentId: category.parentId },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    select: { id: true },
  })

  const ids = siblings.map((s) => s.id)
  const from = ids.indexOf(id)
  const to = direction === "up" ? from - 1 : from + 1
  if (from === -1 || to < 0 || to >= ids.length) return ok
  ;[ids[from], ids[to]] = [ids[to], ids[from]]

  await prisma.$transaction(
    ids.map((sid, index) =>
      prisma.category.update({ where: { id: sid }, data: { sortOrder: index } })
    )
  )
  return ok
}
