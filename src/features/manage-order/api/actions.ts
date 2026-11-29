"use server"

import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { cancelOrder } from "@/entities/order/server"
import { PREV_STATUS } from "@/entities/order"

export type OrderActionResult =
  | { ok: true }
  | { ok: false; error: "forbidden" | "invalid_transition" }

const statusSchema = z.object({
  orderId: z.string().min(1),
  to: z.enum(["CONFIRMED", "SHIPPED", "DONE", "CANCELLED"]),
})

export async function changeOrderStatus(input: unknown): Promise<OrderActionResult> {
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

  return res.count === 1 ? { ok: true } : { ok: false, error: "invalid_transition" }
}

const paidSchema = z.object({ orderId: z.string().min(1) })

export async function markOrderPaid(input: unknown): Promise<OrderActionResult> {
  if (!(await requireAdmin())) return { ok: false, error: "forbidden" }

  const { orderId } = paidSchema.parse(input)

  const res = await prisma.order.updateMany({
    where: { id: orderId, paidAt: null, status: { not: "CANCELLED" } },
    data: { paidAt: new Date() },
  })

  return res.count === 1 ? { ok: true } : { ok: false, error: "invalid_transition" }
}