"use server"

import { z } from "zod"
import { productData, variantData } from "../lib/mappers"
import { ActionAbort } from "@/shared/server/lib/action-result"
import { prisma } from "@/shared/server/db/prisma"
import { isUniqueError } from "@/shared/server/db/errors"
import { requireAdmin } from "@/entities/user/server"
import { productFormSchema } from "../model/schema"
import { ProductActionResult } from "../model/types"

export async function updateProduct(
  input: unknown
): Promise<ProductActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" }

  const id = z
    .string()
    .min(1)
    .safeParse((input as { id?: unknown } | null)?.id)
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
      if (!existing) throw new ActionAbort("not_found")

      const existingIds = new Set(existing.variants.map((x) => x.id))
      const keep = new Set<string>()
      for (const x of v.variants) {
        if (!x.variantId) continue
        if (!existingIds.has(x.variantId)) throw new ActionAbort("validation")
        keep.add(x.variantId)
      }

      for (const removedId of [...existingIds].filter((i) => !keep.has(i))) {
        const used = await tx.orderItem.count({
          where: { variantId: removedId },
        })
        if (used > 0) {
          await tx.productVariant.update({
            where: { id: removedId },
            data: { isActive: false },
          })
        } else {
          await tx.productVariant.delete({ where: { id: removedId } })
        }
      }

      await tx.product.update({
        where: { id: productId },
        data: productData(v),
      })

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
          await tx.productVariant.create({
            data: { productId, ...variantData(x) },
          })
        }
      }
    })

    return { ok: true, id: productId }
  } catch (e) {
    if (e instanceof ActionAbort) return { ok: false, error: e.code }
    if (isUniqueError(e)) return { ok: false, error: "conflict" }
    throw e
  }
}
