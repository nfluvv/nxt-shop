"use server"

import { prisma } from "@/shared/server/db/prisma"
import { inputToMinor } from "@/shared/client/lib/money"
import { requireAdmin } from "@/entities/user/server"
import { ok, fail } from "@/shared/server/lib/action-result"
import { saveDeliverySchema } from "../model/schema"
import type { DeliveryActionResult } from "../model/types"
import { isLastActive } from "../lib/is-last-active"
import { uniqueCode } from "../lib/unique-code"

export async function saveDelivery(
  input: unknown
): Promise<DeliveryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const parsed = saveDeliverySchema.safeParse(input)
  if (!parsed.success) return fail("validation")
  const { id, name, price, needAddress, isActive } = parsed.data

  const data = { name, price: inputToMinor(price), needAddress, isActive }

  if (!id) {
    const last = await prisma.deliveryMethod.aggregate({
      _max: { sortOrder: true },
    })
    await prisma.deliveryMethod.create({
      data: {
        ...data,
        code: await uniqueCode(name),
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    })
    return ok
  }

  const current = await prisma.deliveryMethod.findUnique({
    where: { id },
    select: { isActive: true },
  })
  if (!current) return fail("not_found")

  if (current.isActive && !isActive && (await isLastActive(id))) {
    return fail("last_active")
  }

  await prisma.deliveryMethod.update({ where: { id }, data })
  return ok
}
