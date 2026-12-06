import { AdminOrdersView } from "@/views/admin-orders"

export default function Page(props: {
  searchParams: Promise<{ status?: string }>
}) {
  return <AdminOrdersView searchParams={props.searchParams} />
}
