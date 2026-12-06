"use server"

import { prisma } from "@/shared/server/db/prisma"
import { fail, ok } from "@/shared/server/lib/action-result"
import { saveSchema } from "../model/schema"
import { requireAdmin } from "@/entities/user/api/require-admin"
import { CategoryActionResult } from "../model/types"
import { slugify } from "@/shared/client/lib/slugify"

async function uniqueSlug(name: string) {
  const base = slugify(name, "category")
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const exists = await prisma.category.findUnique({
      where: { slug },
      select: { id: true },
    })
    if (!exists) return slug
  }
  return `${base}-${Date.now()}`
}

async function nextSortOrder(parentId: string | null) {
  const last = await prisma.category.aggregate({
    where: { parentId },
    _max: { sortOrder: true },
  })
  return (last._max.sortOrder ?? -1) + 1
}

export async function saveCategory(
  input: unknown
): Promise<CategoryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const parsed = saveSchema.safeParse(input)
  if (!parsed.success) return fail("validation")
  const { id, name, parentId, imageUrl } = parsed.data

  if (parentId) {
    if (parentId === id) return fail("invalid_parent")
    const parent = await prisma.category.findFirst({
      where: { id: parentId, parentId: null },
      select: { id: true },
    })
    if (!parent) return fail("invalid_parent")
  }

  if (!id) {
    await prisma.category.create({
      data: {
        slug: await uniqueSlug(name),
        name,
        imageUrl,
        parentId,
        sortOrder: await nextSortOrder(parentId),
      },
    })
    return ok
  }

  const current = await prisma.category.findUnique({
    where: { id },
    select: { parentId: true, _count: { select: { children: true } } },
  })
  if (!current) return fail("not_found")
  if (parentId && current._count.children > 0) return fail("nest_has_children")

  const moved = current.parentId !== parentId
  await prisma.category.update({
    where: { id },
    data: {
      name,
      imageUrl,
      parentId,
      ...(moved && { sortOrder: await nextSortOrder(parentId) }),
    },
  })
  return ok
}
