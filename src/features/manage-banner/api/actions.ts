"use server"

import { z } from "zod"
import { prisma } from "@/shared/server/db/prisma"
import { requireAdmin } from "@/entities/user/server"
import { bannerFormSchema } from "../model/schema"

export type BannerActionError = "forbidden" | "validation" | "not_found"
export type BannerActionResult = { ok: true } | { ok: false; error: BannerActionError }

const fail = (error: BannerActionError): BannerActionResult => ({ ok: false, error })
const ok: BannerActionResult = { ok: true }

const idSchema = z.string().min(1)
const saveSchema = bannerFormSchema.extend({ id: idSchema.optional() })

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

export async function setBannerActive(input: unknown): Promise<BannerActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id, isActive } = z
    .object({ id: idSchema, isActive: z.boolean() })
    .parse(input)

  const res = await prisma.banner.updateMany({ where: { id }, data: { isActive } })
  return res.count === 1 ? ok : fail("not_found")
}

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

export async function deleteBanner(input: unknown): Promise<BannerActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id } = z.object({ id: idSchema }).parse(input)
  const res = await prisma.banner.deleteMany({ where: { id } })
  return res.count === 1 ? ok : fail("not_found")
}