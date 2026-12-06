"use server";

import { productData, variantData } from "../lib/mappers";
import { prisma } from "@/shared/server/db/prisma";
import { isUniqueError } from "@/shared/server/db/errors";
import { requireAdmin } from "@/entities/user/server";
import { productFormSchema } from "../model/schema";
import { ProductActionResult } from "../model/types";
import { generateUniqueProductSlug } from "../lib/unique-slug";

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
        slug: await generateUniqueProductSlug(v.title),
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