"use server"

import { Prisma } from "@prisma/client"
import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { slugify } from "@/shared/client/lib/slugify"
import { requireAdmin } from "@/entities/user/server"
import { categoryFormSchema } from "../model/schema"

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

const fail = (error: CategoryActionError): CategoryActionResult => ({ ok: false, error })
const ok: CategoryActionResult = { ok: true }

const idSchema = z.string().min(1)

async function uniqueSlug(name: string) {
  const base = slugify(name, "category")
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const exists = await prisma.category.findUnique({ where: { slug }, select: { id: true } })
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

const saveSchema = categoryFormSchema.extend({ id: idSchema.optional() })

export async function saveCategory(input: unknown): Promise<CategoryActionResult> {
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

const moveSchema = z.object({ id: idSchema, direction: z.enum(["up", "down"]) })

export async function moveCategory(input: unknown): Promise<CategoryActionResult> {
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

export async function deleteCategory(input: unknown): Promise<CategoryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id } = z.object({ id: idSchema }).parse(input)

  const category = await prisma.category.findUnique({
    where: { id },
    select: { _count: { select: { products: true, children: true } } },
  })
  if (!category) return fail("not_found")
  if (category._count.children > 0) return fail("has_children")
  if (category._count.products > 0) return fail("has_products")

  try {
    await prisma.category.delete({ where: { id } })
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") {
      return fail("has_products")
    }
    throw e
  }
  return ok
}