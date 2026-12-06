"use server"

import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { ok, fail } from "@/shared/server/lib/action-result"
import { idSchema } from "../model/schema"
import type { DeliveryActionResult } from "../model/types"
import { isLastActive } from "../lib/is-last-active"

export async function setDeliveryActive(
  input: unknown
): Promise<DeliveryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const parsed = z
    .object({ id: idSchema, isActive: z.boolean() })
    .safeParse(input)
  if (!parsed.success) return fail("validation")
  const { id, isActive } = parsed.data

  if (!isActive && (await isLastActive(id))) return fail("last_active")

  const res = await prisma.deliveryMethod.updateMany({
    where: { id },
    data: { isActive },
  })
  return res.count === 1 ? ok : fail("not_found")
}
