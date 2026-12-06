"use server"

import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { ok, fail } from "@/shared/server/lib/action-result"
import { idSchema } from "../model/schema"
import type { DeliveryActionResult } from "../model/types"

export async function moveDelivery(
  input: unknown
): Promise<DeliveryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const parsed = z
    .object({ id: idSchema, direction: z.enum(["up", "down"]) })
    .safeParse(input)
  if (!parsed.success) return fail("validation")
  const { id, direction } = parsed.data

  const all = await prisma.deliveryMethod.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
    select: { id: true },
  })

  const ids = all.map((d) => d.id)
  const from = ids.indexOf(id)
  const to = direction === "up" ? from - 1 : from + 1
  if (from === -1) return fail("not_found")
  if (to < 0 || to >= ids.length) return ok
  ;[ids[from], ids[to]] = [ids[to], ids[from]]

  await prisma.$transaction(
    ids.map((did, index) =>
      prisma.deliveryMethod.update({
        where: { id: did },
        data: { sortOrder: index },
      })
    )
  )
  return ok
}
