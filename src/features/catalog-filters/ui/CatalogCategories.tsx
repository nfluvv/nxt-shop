"use client"

import { useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { cn } from "@/shared/client/lib/utils"

interface Props {
  categories: { id: string; slug: string; name: string }[]
}

export function CatalogCategories({ categories }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations("catalog")
  const [, startTransition] = useTransition()

  const activeCategory = searchParams.get("category")

  const apply = (mutate: (p: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams.toString())
    mutate(params)
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    })
  }

  const chip = (active: boolean) =>
    cn(
      "rounded-xl px-3.5 py-1.5 text-sm transition-colors",
      active && "bg-primary/15 font-medium"
    )

  return (
    <div className="-mx-4 flex scrollbar-none gap-2 overflow-x-auto px-4">
      <button
        type="button"
        onClick={() => apply((p) => p.delete("category"))}
        className={cn(chip(!activeCategory), "shrink-0")}
      >
        {t("allCategories")}
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => apply((p) => p.set("category", c.slug))}
          className={cn(chip(activeCategory === c.slug), "shrink-0")}
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}
