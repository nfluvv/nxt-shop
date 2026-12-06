import Image from "next/image"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"
import { ChevronLeft } from "lucide-react"

import { Link } from "@/shared/i18n/navigation"
import { Container } from "@/shared/client/ui"
import { formatPrice } from "@/shared/client/lib/format-price"
import { formatDateTime } from "@/shared/client/lib/format-date"
import { AuthGate } from "@/features/telegram-auth"
import { CancelOrderButton } from "@/features/cancel-order"
import { ContactSupport } from "@/features/contact-support"
import { OrderProgress, OrderStatusBadge } from "@/entities/order"
import { getCurrentUser } from "@/entities/user/server"
import { getOrderByNumber } from "@/entities/order/server"

export async function OrderView({ number }: { number: number }) {
  const t = await getTranslations("orders")

  const user = await getCurrentUser()
  if (!user) return <AuthGate />

  const order = await getOrderByNumber(user.id, number)
  if (!order) notFound()

  const money = (n: number) => formatPrice(n, order.currency)

  return (
    <main className="py-2">
      <Container className="flex flex-col gap-5">
        <Link
          href="/orders"
          className="flex items-center text-sm text-muted-foreground active:opacity-70"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("back")}
        </Link>

        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black">
              {t("orderTitle", { number: order.number })}
            </h1>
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

        <OrderProgress status={order.status} />
        <p className="text-sm text-muted-foreground">
          {t(`hint.${order.status}`)}
        </p>

        <Block title={t("items")}>
          <ul className="flex flex-col gap-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-tight">
                    {item.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[item.color, item.size].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="shrink-0 text-right text-sm">
                  <p className="font-medium">
                    {money(item.price * item.quantity)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {money(item.price)} × {item.quantity}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-1 flex flex-col gap-1 border-t border-border/50 pt-3 text-sm">
            <Row label={t("itemsTotal")} value={money(order.itemsTotal)} />
            <Row
              label={t("deliveryPrice")}
              value={
                order.deliveryPrice === 0
                  ? t("free")
                  : money(order.deliveryPrice)
              }
            />
            <Row label={t("total")} value={money(order.total)} bold />
          </div>
        </Block>

        <Block title={t("delivery")}>
          <p className="text-sm">{order.deliveryMethod.name}</p>
          {order.address && (
            <p className="text-sm text-muted-foreground">{order.address}</p>
          )}
        </Block>

        <Block title={t("contacts")}>
          <p className="text-sm">{order.contactName}</p>
          <p className="text-sm text-muted-foreground">{order.contactPhone}</p>
        </Block>

        {order.comment && (
          <Block title={t("comment")}>
            <p className="text-sm whitespace-pre-line">{order.comment}</p>
          </Block>
        )}

        <div className="flex flex-col gap-1">
          <ContactSupport
            label={t("support")}
            message={t("supportMessage", { number: order.number })}
          />
          {order.status === "NEW" && (
            <CancelOrderButton orderId={order.id} number={order.number} />
          )}
        </div>
      </Container>
    </main>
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
      <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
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
