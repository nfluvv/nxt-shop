import "server-only"

import { prisma } from "@/shared/server/db/prisma"
import type { AdminDelivery } from "../model/types"

export async function getAdminDeliveryMethods(): Promise<AdminDelivery[]> {
  const rows = await prisma.deliveryMethod.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      price: true,
      needAddress: true,
      isActive: true,
      _count: { select: { orders: true } },
    },
  })

  return rows.map(({ _count, ...d }) => ({ ...d, ordersCount: _count.orders }))
}
