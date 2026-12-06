import { AdminProductsView } from "@/views/admin-products"

export default function Page(props: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>
}) {
  return <AdminProductsView searchParams={props.searchParams} />
}
