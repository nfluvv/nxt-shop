"use server"

import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { ok, fail } from "@/shared/server/lib/action-result"
import { BannerActionResult } from "../model/types"
import { idSchema } from "../model/schema"

export async function setBannerActive(
  input: unknown
): Promise<BannerActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id, isActive } = z
    .object({ id: idSchema, isActive: z.boolean() })
    .parse(input)

  const res = await prisma.banner.updateMany({
    where: { id },
    data: { isActive },
  })
  return res.count === 1 ? ok : fail("not_found")
}
