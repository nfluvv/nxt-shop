"use server"

import { Prisma } from "@prisma/client"
import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { ok, fail } from "@/shared/server/lib/action-result"
import { idSchema } from "../model/schema"
import type { DeliveryActionResult } from "../model/types"
import { isLastActive } from "../lib/is-last-active"

export async function deleteDelivery(
  input: unknown
): Promise<DeliveryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const parsed = z.object({ id: idSchema }).safeParse(input)
  if (!parsed.success) return fail("validation")
  const { id } = parsed.data

  const method = await prisma.deliveryMethod.findUnique({
    where: { id },
    select: { isActive: true, _count: { select: { orders: true } } },
  })
  if (!method) return fail("not_found")
  if (method._count.orders > 0) return fail("has_orders")
  if (method.isActive && (await isLastActive(id))) return fail("last_active")

  try {
    await prisma.deliveryMethod.delete({ where: { id } })
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2003"
    ) {
      return fail("has_orders")
    }
    throw e
  }
  return ok
}
