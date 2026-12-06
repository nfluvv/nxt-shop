import { z } from "zod"

export const statusSchema = z.object({
  orderId: z.string().min(1),
  to: z.enum(["CONFIRMED", "SHIPPED", "DONE", "CANCELLED"]),
})

export const paidSchema = z.object({ orderId: z.string().min(1) })
