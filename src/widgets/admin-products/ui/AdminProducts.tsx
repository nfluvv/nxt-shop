"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Plus, Search } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button, Input } from "@/shared/client/ui"
import { cn } from "@/shared/client/lib/utils"

import {
  useAdminProductsQuery,
  type ProductStatusFilter,
} from "../api/use-admin-products-query"
import { AdminProductCard } from "./AdminProductCard"

type Props = {
  initialQuery: string
  initialStatus: ProductStatusFilter
  initialPage: number
}

function syncUrl(q: string, status: ProductStatusFilter, page: number) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (status) params.set("status", status)
  if (page > 1) params.set("page", String(page))
  const qs = params.toString()
  window.history.replaceState(
    null,
    "",
    qs ? `?${qs}` : window.location.pathname
  )
}

export function AdminProducts({
  initialQuery,
  initialStatus,
  initialPage,
}: Props) {
  const t = useTranslations("adminProducts")

  const [query, setQuery] = useState(initialQuery)
  const [search, setSearch] = useState(initialQuery)
  const [status, setStatus] = useState(initialStatus)
  const [page, setPage] = useState(initialPage)

  useEffect(() => {
    const value = search.trim()
    if (value === query) return

    const id = setTimeout(() => {
      setQuery(value)
      setPage(1)
      syncUrl(value, status, 1)
    }, 350)
    return () => clearTimeout(id)
  }, [search, query, status])

  const { data, isPending, isError } = useAdminProductsQuery(
    query,
    status,
    page
  )

  const changeStatus = (next: ProductStatusFilter) => {
    setStatus(next)
    setPage(1)
    syncUrl(query, next, 1)
  }

  const changePage = (next: number) => {
    setPage(next)
    syncUrl(query, status, next)
  }

  if (isError) {
    return <p className="text-sm text-destructive">{t("loadError")}</p>
  }

  const all = data ? data.counts.active + data.counts.archived : 0

  const tab = (active: boolean) =>
    cn(
      "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors active:bg-muted",
      active ? "border-primary bg-primary/10 font-medium" : "border-border/50"
    )

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-10 rounded-xl pl-10"
          />
        </div>
        <Button asChild className="h-10 rounded-xl">
          <Link href="/admin/products/new">
            <Plus className="mr-1 h-4 w-4" />
            {t("new")}
          </Link>
        </Button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => changeStatus(undefined)}
          className={tab(!status)}
        >
          {t("all")}
          {data && (
            <span className="rounded-full bg-muted px-1.5 text-xs">{all}</span>
          )}
        </button>
        <button
          type="button"
          onClick={() => changeStatus("active")}
          className={tab(status === "active")}
        >
          {t("activeTab")}
          {data && (
            <span className="rounded-full bg-muted px-1.5 text-xs">
              {data.counts.active}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => changeStatus("archived")}
          className={tab(status === "archived")}
        >
          {t("archivedTab")}
          {data && (
            <span className="rounded-full bg-muted px-1.5 text-xs">
              {data.counts.archived}
            </span>
          )}
        </button>
      </div>

      {isPending ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("loading")}
        </p>
      ) : data.products.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {data.products.map((p) => (
            <AdminProductCard key={p.id} product={p} />
          ))}
        </ul>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {t("pagination", { page: data.page, totalPages: data.totalPages })}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => changePage(page - 1)}
            >
              {t("prev")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages}
              onClick={() => changePage(page + 1)}
            >
              {t("next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
