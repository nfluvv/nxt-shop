"use client"

import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Button, Input } from "@/shared/client/ui"
import { Search, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTransition } from "react"

export function CatalogSearch() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const t = useTranslations("catalog")
  const [, startTransition] = useTransition()

  const searchForm = useForm<{ query: string }>({
    defaultValues: { query: searchParams.get("query") ?? "" },
  })
  const query = useWatch({ control: searchForm.control, name: "query" })

  useEffect(() => {
    const id = setTimeout(() => {
      const value = (query ?? "").trim()
      if (value === (searchParams.get("query") ?? "")) return

      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set("query", value)
      else params.delete("query")

      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false })
      })
    }, 400)

    return () => clearTimeout(id)
  }, [query, searchParams, pathname, router, startTransition])

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
      <Input
        placeholder={t("search")}
        {...searchForm.register("query")}
        className="h-10 rounded-xl pr-10 pl-10 shadow-none"
      />
      {query && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => searchForm.setValue("query", "")}
          className="absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2 rounded-lg"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  )
}
