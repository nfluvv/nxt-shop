import "server-only"

import type { Prisma } from "@prisma/client"
import { prisma } from "@/shared/server/db/prisma"

const PAGE_SIZE = 20

type Params = { q?: string; status?: "active" | "archived"; page?: number }

export async function getAdminProducts({
  q = "",
  status,
  page = 1,
}: Params = {}) {
  const query = q.trim()

  const where: Prisma.ProductWhereInput = {
    ...(status && { isActive: status === "active" }),
    ...(query && {
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { slug: { contains: query, mode: "insensitive" } },
      ],
    }),
  }

  const [rows, total, groups] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        title: true,
        price: true,
        currency: true,
        isActive: true,
        category: { select: { name: true } },
        images: {
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: { url: true },
        },
        variants: { select: { stock: true } },
      },
    }),
    prisma.product.count({ where }),
    prisma.product.groupBy({ by: ["isActive"], _count: { _all: true } }),
  ])

  const count = (active: boolean) =>
    groups.find((g) => g.isActive === active)?._count._all ?? 0

  return {
    products: rows.map(({ images, variants, category, ...p }) => ({
      ...p,
      category: category.name,
      image: images[0]?.url ?? null,
      variantsCount: variants.length,
      stock: variants.reduce((sum, v) => sum + v.stock, 0),
    })),
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    page,
    counts: { active: count(true), archived: count(false) },
  }
}

export const getAdminProduct = (id: string) =>
  prisma.product.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      categoryId: true,
      price: true,
      oldPrice: true,
      isActive: true,
      images: { orderBy: { sortOrder: "asc" }, select: { url: true } },
      variants: {
        orderBy: [{ color: "asc" }, { size: "asc" }],
        select: {
          id: true,
          size: true,
          color: true,
          colorHex: true,
          priceDelta: true,
          stock: true,
          isActive: true,
        },
      },
    },
  })
