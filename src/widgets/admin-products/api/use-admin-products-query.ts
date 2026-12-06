import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ADMIN_PRODUCTS_KEY } from "@/entities/product"

export type ProductStatusFilter = "active" | "archived" | undefined

export type AdminProductsResponse = {
  products: Array<{
    id: string
    title: string
    price: number
    currency: string
    isActive: boolean
    category: string
    image: string | null
    variantsCount: number
    stock: number
  }>
  total: number
  totalPages: number
  page: number
  counts: { active: number; archived: number }
}

export const adminProductsQueryKey = (
  q: string,
  status: ProductStatusFilter,
  page: number
) => [ADMIN_PRODUCTS_KEY, q, status ?? "all", page] as const

export function useAdminProductsQuery(
  q: string,
  status: ProductStatusFilter,
  page: number
) {
  return useQuery({
    queryKey: adminProductsQueryKey(q, status, page),

    queryFn: async (): Promise<AdminProductsResponse> => {
      const params = new URLSearchParams({ q, page: String(page) })
      if (status) params.set("status", status)

      const res = await fetch(`/api/admin/products?${params}`)
      if (!res.ok) throw new Error("Failed to load products")

      return res.json()
    },

    placeholderData: keepPreviousData,
  })
}
