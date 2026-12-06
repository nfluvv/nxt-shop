import "server-only"

import type { OrderStatus } from "@prisma/client"
import { prisma } from "@/shared/server/db/prisma"

const PAGE_SIZE = 20

type Params = { status?: OrderStatus; page?: number }

export async function getAdminOrders({ status, page = 1 }: Params = {}) {
  const where = status ? { status } : {}

  const [orders, total, groups] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        number: true,
        status: true,
        contactName: true,
        total: true,
        currency: true,
        createdAt: true,
        paidAt: true,
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ])

  return {
    orders,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    page,
    counts: Object.fromEntries(
      groups.map((g) => [g.status, g._count._all])
    ) as Partial<Record<OrderStatus, number>>,
  }
}

export async function getOrderStatusCounts() {
  const rows = await prisma.order.groupBy({
    by: ["status"],
    _count: { _all: true },
  })
  return Object.fromEntries(
    rows.map((r) => [r.status, r._count._all])
  ) as Partial<Record<OrderStatus, number>>
}

export const getAdminOrder = (number: number) =>
  prisma.order.findUnique({
    where: { number },
    select: {
      id: true,
      number: true,
      status: true,
      createdAt: true,
      paidAt: true,
      contactName: true,
      contactPhone: true,
      address: true,
      comment: true,
      itemsTotal: true,
      deliveryPrice: true,
      total: true,
      currency: true,
      deliveryMethod: { select: { name: true } },
      user: { select: { username: true } },
      items: {
        select: {
          id: true,
          title: true,
          size: true,
          color: true,
          imageUrl: true,
          price: true,
          quantity: true,
        },
      },
    },
  })
