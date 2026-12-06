"use server"

import { z } from "zod";
import { prisma } from "@/shared/server/db/prisma";
import { requireAdmin } from "@/entities/user/server";
import { ok, fail } from "@/shared/server/lib/action-result";
import { BannerActionResult } from "../model/types";
import { idSchema } from "../model/schema";

export async function moveBanner(input: unknown): Promise<BannerActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id, direction } = z
    .object({ id: idSchema, direction: z.enum(["up", "down"]) })
    .parse(input)

  const all = await prisma.banner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    select: { id: true },
  })

  const ids = all.map((b) => b.id)
  const from = ids.indexOf(id)
  const to = direction === "up" ? from - 1 : from + 1
  if (from === -1) return fail("not_found")
  if (to < 0 || to >= ids.length) return ok
  ;[ids[from], ids[to]] = [ids[to], ids[from]]

  await prisma.$transaction(
    ids.map((bid, index) =>
      prisma.banner.update({ where: { id: bid }, data: { sortOrder: index } })
    )
  )
  return ok
}