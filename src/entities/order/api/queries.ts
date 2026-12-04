import "server-only"

import { prisma } from "@/shared/server/db/prisma"

const ACTIVE = ["NEW", "CONFIRMED", "SHIPPED"] as const

export const getOrderByNumber = (userId: string, number: number) =>
  prisma.order.findFirst({
    where: { userId, number },
    select: {
      number: true,
      status: true,
      total: true,
      currency: true,
      createdAt: true,
      deliveryMethod: { select: { name: true } },
      items: {
        select: {
          id: true,
          title: true,
          size: true,
          color: true,
          price: true,
          quantity: true,
        },
      },
    },
  })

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