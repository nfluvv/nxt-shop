import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ChevronLeft } from "lucide-react"
import { formatPrice } from "@/shared/client/lib/format-price"
import { formatDateTime } from "@/shared/client/lib/format-date"
import { requireAdmin } from "@/entities/user/server"
import { getAdminOrder } from "@/entities/order/server"
import { OrderStatusBadge } from "@/entities/order"
import { OrderActions } from "@/features/manage-order"
import { Container } from "@/shared/client/ui"

export async function AdminOrderView({ number }: { number: number }) {
  if (!(await requireAdmin())) notFound()

  const t = await getTranslations("adminOrders")
  const order = await getAdminOrder(number)
  if (!order) notFound()

  return (
    <Container className="flex flex-col gap-5 py-5">
      <Link
        href="/admin/orders"
        className="flex items-center text-sm text-muted-foreground active:opacity-70"
      >
        <ChevronLeft className="h-4 w-4" />
        {t("back")}
      </Link>

      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black">#{order.number}</h2>
          <p className="text-xs text-muted-foreground">
            {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <OrderStatusBadge status={order.status} />
          {order.paidAt && (
            <span className="text-xs text-green-600">{t("paid")}</span>
          )}
        </div>
      </div>

      <OrderActions
        orderId={order.id}
        status={order.status}
        isPaid={!!order.paidAt}
      />

      <Block title={t("customer")}>
        <p className="font-medium">{order.contactName}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a href={`tel:${order.contactPhone}`} className="text-primary">
            {order.contactPhone}
          </a>
          {order.user.username && (
            <a
              href={`https://t.me/${order.user.username}`}
              target="_blank"
              rel="noreferrer"
              className="text-primary"
            >
              @{order.user.username}
            </a>
          )}
        </div>
      </Block>

      <Block title={t("delivery")}>
        <p>{order.deliveryMethod.name}</p>
        {order.address && (
          <p className="text-sm text-muted-foreground">{order.address}</p>
        )}
      </Block>

      {order.comment && (
        <Block title={t("comment")}>
          <p className="text-sm whitespace-pre-line">{order.comment}</p>
        </Block>
      )}

      <Block title={t("items")}>
        <ul className="flex flex-col gap-3">
          {order.items.map((i) => (
            <li key={i.id} className="flex gap-3">
              <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                {i.imageUrl && (
                  <Image
                    src={i.imageUrl}
                    alt=""
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm leading-tight">{i.title}</p>
                <p className="text-xs text-muted-foreground">
                  {[i.color, i.size].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p className="font-medium">
                  {formatPrice(i.price * i.quantity, order.currency)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatPrice(i.price, order.currency)} × {i.quantity}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-1 flex flex-col gap-1 border-t border-border/50 pt-3 text-sm">
          <Row
            label={t("itemsTotal")}
            value={formatPrice(order.itemsTotal, order.currency)}
          />
          <Row
            label={t("deliveryPrice")}
            value={formatPrice(order.deliveryPrice, order.currency)}
          />
          <Row
            label={t("total")}
            value={formatPrice(order.total, order.currency)}
            bold
          />
        </div>
      </Block>
    </Container>
  )
}

function Block({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-border/50 p-3.5">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  )
}

function Row({
  label,
  value,
  bold,
}: {
  label: string
  value: string
  bold?: boolean
}) {
  return (
    <div
      className={
        bold
          ? "flex justify-between font-bold"
          : "flex justify-between text-muted-foreground"
      }
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}
