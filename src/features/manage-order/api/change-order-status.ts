"use server"

import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { cancelOrder } from "@/entities/order/server"
import { PREV_STATUS } from "@/entities/order"
import { OrderActionResult } from "../model/types"
import { statusSchema } from "../model/schema"

export async function changeOrderStatus(
  input: unknown
): Promise<OrderActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" }

  const { orderId, to } = statusSchema.parse(input)

  if (to === "CANCELLED") {
    const res = await cancelOrder(orderId)
    return res.ok ? { ok: true } : { ok: false, error: "invalid_transition" }
  }

  const res = await prisma.order.updateMany({
    where: { id: orderId, status: PREV_STATUS[to] },
    data: { status: to },
  })

  return res.count === 1
    ? { ok: true }
    : { ok: false, error: "invalid_transition" }
}
