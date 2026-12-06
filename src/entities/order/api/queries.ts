import "server-only"

import { prisma } from "@/shared/server/db/prisma"

const ACTIVE = ["NEW", "CONFIRMED", "SHIPPED"] as const

export async function getActiveOrdersSummary(userId: string) {
  const [count, latest] = await Promise.all([
    prisma.order.count({ where: { userId, status: { in: [...ACTIVE] } } }),
    prisma.order.findFirst({
      where: { userId, status: { in: [...ACTIVE] } },
      orderBy: { createdAt: "desc" },
      select: { number: true, status: true, total: true, currency: true },
    }),
  ])
  return { count, latest }
}

export const getOrderByNumber = (userId: string, number: number) =>
  prisma.order.findFirst({
    where: { userId, number },
    select: {
      id: true,
      number: true,
      status: true,
      total: true,
      itemsTotal: true,
      deliveryPrice: true,
      currency: true,
      createdAt: true,
      paidAt: true,
      address: true,
      comment: true,
      contactName: true,
      contactPhone: true,
      deliveryMethod: { select: { name: true } },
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

export const getUserOrders = (userId: string) =>
  prisma.order.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
    select: {
      number: true,
      status: true,
      total: true,
      currency: true,
      createdAt: true,
      paidAt: true,
      _count: { select: { items: true } },
      items: { take: 3, select: { id: true, imageUrl: true } },
    },
  })

export type UserOrderListItem = Awaited<
  ReturnType<typeof getUserOrders>
>[number]
