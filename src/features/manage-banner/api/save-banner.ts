"use server"

import { prisma } from "@/shared/server/db/prisma";
import { requireAdmin } from "@/entities/user/server";
import { ok, fail } from "@/shared/server/lib/action-result";
import { BannerActionResult } from "../model/types";
import { saveSchema } from "../model/schema";

export async function saveBanner(input: unknown): Promise<BannerActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const parsed = saveSchema.safeParse(input)
  if (!parsed.success) return fail("validation")
  const { id, imageUrl, title, link, isActive } = parsed.data

  const data = { imageUrl, title: title || null, link: link || null, isActive }

  if (!id) {
    const last = await prisma.banner.aggregate({ _max: { sortOrder: true } })
    await prisma.banner.create({
      data: { ...data, sortOrder: (last._max.sortOrder ?? -1) + 1 },
    })
    return ok
  }

  const res = await prisma.banner.updateMany({ where: { id }, data })
  return res.count === 1 ? ok : fail("not_found")
}