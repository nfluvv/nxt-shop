"use server"

import { Prisma } from "@prisma/client"
import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { slugify } from "@/shared/client/lib/slugify"
import { requireAdmin } from "@/entities/user/server"
import { inputToMinor } from "../lib/money"
import { productFormSchema, type ProductFormValues } from "../model/schema"

export type ProductActionError =
  | "forbidden"
  | "validation"
  | "invalid_category"
  | "not_found"
  | "conflict"

export type ProductActionResult =
  | { ok: true; id: string }
  | { ok: false; error: ProductActionError }

class Abort extends Error {
  constructor(public code: ProductActionError) {
    super(code)
  }
}

const nullable = (s: string) => s.trim() || null

const productData = (v: ProductFormValues) => ({
  title: v.title,
  description: nullable(v.description),
  categoryId: v.categoryId,
  price: inputToMinor(v.price),
  oldPrice: v.oldPrice ? inputToMinor(v.oldPrice) : null,
  isActive: v.isActive,
})

const variantData = (x: ProductFormValues["variants"][number]) => ({
  size: nullable(x.size),
  color: nullable(x.color),
  colorHex: nullable(x.colorHex),
  priceDelta: inputToMinor(x.priceDelta),
  stock: Number(x.stock),
  isActive: x.isActive,
})

const isUniqueError = (e: unknown) =>
  e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002"

async function uniqueSlug(title: string) {
  const base = slugify(title)
  for (let n = 1; n < 50; n++) {
    const slug = n === 1 ? base : `${base}-${n}`
    const exists = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    })
    if (!exists) return slug
  }
  return `${base}-${Date.now()}`
}

export async function createProduct(input: unknown): Promise<ProductActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" }

  const parsed = productFormSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "validation" }
  const v = parsed.data

  const category = await prisma.category.findUnique({
    where: { id: v.categoryId },
    select: { id: true },
  })
  if (!category) return { ok: false, error: "invalid_category" }

  try {
    const product = await prisma.product.create({
      data: {
        slug: await uniqueSlug(v.title),
        ...productData(v),
        images: {
          create: v.images.map((i, n) => ({ url: i.url, sortOrder: n })),
        },
        variants: { create: v.variants.map(variantData) },
      },
      select: { id: true },
    })
    return { ok: true, id: product.id }
  } catch (e) {
    if (isUniqueError(e)) return { ok: false, error: "conflict" }
    throw e
  }
}

export async function updateProduct(input: unknown): Promise<ProductActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" }

  const id = z.string().min(1).safeParse((input as { id?: unknown } | null)?.id)
  const parsed = productFormSchema.safeParse(input)
  if (!id.success || !parsed.success) return { ok: false, error: "validation" }
  const productId = id.data
  const v = parsed.data

  const category = await prisma.category.findUnique({
    where: { id: v.categoryId },
    select: { id: true },
  })
  if (!category) return { ok: false, error: "invalid_category" }

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({
        where: { id: productId },
        select: { variants: { select: { id: true } } },
      })
      if (!existing) throw new Abort("not_found")

      const existingIds = new Set(existing.variants.map((x) => x.id))
      const keep = new Set<string>()
      for (const x of v.variants) {
        if (!x.variantId) continue
        if (!existingIds.has(x.variantId)) throw new Abort("validation")
        keep.add(x.variantId)
      }


      for (const removedId of [...existingIds].filter((i) => !keep.has(i))) {
        const used = await tx.orderItem.count({ where: { variantId: removedId } })
        if (used > 0) {
          await tx.productVariant.update({
            where: { id: removedId },
            data: { isActive: false },
          })
        } else {
          await tx.productVariant.delete({ where: { id: removedId } })
        }
      }

      await tx.product.update({ where: { id: productId }, data: productData(v) })

      await tx.productImage.deleteMany({ where: { productId } })
      await tx.productImage.createMany({
        data: v.images.map((i, n) => ({ productId, url: i.url, sortOrder: n })),
      })

      for (const x of v.variants) {
        if (x.variantId) {
          await tx.productVariant.update({
            where: { id: x.variantId },
            data: variantData(x),
          })
        } else {
          await tx.productVariant.create({ data: { productId, ...variantData(x) } })
        }
      }
    })

    return { ok: true, id: productId }
  } catch (e) {
    if (e instanceof Abort) return { ok: false, error: e.code }
    if (isUniqueError(e)) return { ok: false, error: "conflict" }
    throw e
  }
}