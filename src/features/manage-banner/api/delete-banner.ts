"use server";

import { z } from "zod";
import { prisma } from "@/shared/server/db/prisma";
import { requireAdmin } from "@/entities/user/server";
import { ok, fail } from "@/shared/server/lib/action-result";
import { BannerActionResult } from "../model/types";
import { idSchema } from "../model/schema";

export async function deleteBanner(input: unknown): Promise<BannerActionResult> {
  if (!(await requireAdmin())) return fail("forbidden");

  const parsed = z.object({ id: idSchema }).safeParse(input);
  if (!parsed.success) return fail("validation");

  const res = await prisma.banner.deleteMany({ where: { id: parsed.data.id } });
  return res.count === 1 ? ok : fail("not_found");
}
