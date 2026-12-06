"use server"

import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { OrderActionResult } from "../model/types"
import { paidSchema } from "../model/schema"

export async function markOrderPaid(
  input: unknown
): Promise<OrderActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" }

  const { orderId } = paidSchema.parse(input)

  const res = await prisma.order.updateMany({
    where: { id: orderId, paidAt: null, status: { not: "CANCELLED" } },
    data: { paidAt: new Date() },
  })

  return res.count === 1
    ? { ok: true }
    : { ok: false, error: "invalid_transition" }
}
