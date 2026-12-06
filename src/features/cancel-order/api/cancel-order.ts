"use server"

import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { sendTelegramMessage } from "@/shared/server/telegram/send-message"
import { getCurrentUser } from "@/entities/user/server"
import { cancelOrder } from "@/entities/order/server"

export type CancelMyOrderResult =
  { ok: true } | { ok: false; error: "unauthorized" | "not_cancellable" }

export async function cancelMyOrder(
  input: unknown
): Promise<CancelMyOrderResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "unauthorized" }

  const { orderId } = z.object({ orderId: z.string().min(1) }).parse(input)

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId: user.id },
    select: { number: true },
  })
  if (!order) return { ok: false, error: "not_cancellable" }

  const res = await cancelOrder(orderId, { byUserId: user.id })
  if (!res.ok) return { ok: false, error: "not_cancellable" }

  const chatId = process.env.ADMIN_CHAT_ID
  if (chatId) {
    await sendTelegramMessage(
      chatId,
      `❌ Клиент отменил заказ #${order.number}`
    ).catch((e) =>
      console.error(`[order #${order.number}] cancel notify failed`, e)
    )
  }

  return { ok: true }
}
