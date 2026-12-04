
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect, notFound } from "next/navigation";
import { isAdmin } from "@/lib/supabase/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import OrderStatusForm from "./OrderStatusForm";

type OrderItem = {
  id: string;
  product_id: string;
  product_name: string;
  variant: Record<string, unknown> | string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

async function OrderDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;

  const authorized = await isAdmin();

  if (!authorized) {
    redirect("/login");
  }

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !order) {
    notFound();
  }

  const { data: items, error: itemsError } = await supabaseAdmin
    .from("order_items")
    .select(
      "id, product_id, product_name, variant, quantity, unit_price, line_total"
    )
    .eq("order_id", id);

  if (itemsError) {
    console.error("Order items error:", itemsError);
  }

  function formatVariant(variant: OrderItem["variant"]) {
    if (!variant) return "لا توجد خيارات";

    if (typeof variant === "string") {
      return variant;
    }

    return Object.entries(variant)
      .map(([key, value]) => `${key}: ${String(value)}`)
      .join(" - ");
  }

  const statusLabels: Record<string, string> = {
    pending_confirmation: "بانتظار التأكيد",
    confirmed: "تم التأكيد",
    preparing: "قيد التجهيز",
    shipped: "تم الشحن",
    delivered: "تم التسليم",
    cancelled: "ملغي",
  };

  return (
    <main dir="rtl" className="min-h-screen bg-[#faf6f3] p-6">
      <div className="mx-auto max-w-6xl">
        <a
          href="/admin"
          className="mb-6 inline-block text-sm text-[#9b7168] hover:underline"
        >
          ← العودة إلى الطلبات
        </a>

        <h1 className="mb-2 text-2xl font-bold text-[#6b4c45]">
          تفاصيل الطلب
        </h1>

        <p className="mb-8 text-gray-500">
          رقم الطلب: {order.order_number}
        </p>

        <div className="mb-6 grid gap-5 md:grid-cols-2">
          <section className="rounded-2xl border border-[#eee5df] bg-white p-6 shadow-sm">
            <h2 className="mb-5 font-bold text-[#6b4c45]">
              بيانات العميل
            </h2>

            <div className="space-y-3 text-sm">
              <p>الاسم: {order.customer_name}</p>
              <p>
                رقم الجوال:{" "}
                <span dir="ltr">{order.customer_phone}</span>
              </p>
              <p>البريد الإلكتروني: {order.customer_email || "غير متوفر"}</p>
              <p>الدولة: {order.country}</p>
              <p>المدينة: {order.city}</p>
              <p>الحي: {order.district}</p>
              <p>العنوان: {order.address}</p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#eee5df] bg-white p-6 shadow-sm">
            <h2 className="mb-5 font-bold text-[#6b4c45]">
              معلومات الطلب
            </h2>

            <div className="space-y-3 text-sm">
              <p>
                الحالة:{" "}
                {statusLabels[order.status] || order.status}
              </p>
              <p>
                طريقة الدفع:{" "}
                {order.payment_method === "bank_transfer"
                  ? "تحويل بنكي"
                  : order.payment_method}
              </p>
              <p>
                تاريخ الطلب:{" "}
                {new Date(order.created_at).toLocaleString("ar-SA")}
              </p>
              <p>عدد المنتجات: {order.items_count}</p>
              <p>ملاحظات: {order.notes || "لا توجد ملاحظات"}</p>
            </div>

            <OrderStatusForm
              orderId={order.id}
              initialStatus={order.status}
            />
          </section>
        </div>

        <section className="mb-6 overflow-x-auto rounded-2xl border border-[#eee5df] bg-white shadow-sm">
          <h2 className="border-b border-[#eee5df] p-5 font-bold text-[#6b4c45]">
            المنتجات
          </h2>

          {itemsError ? (
            <p className="p-6 text-red-600">
              تعذر تحميل المنتجات.
            </p>
          ) : !items?.length ? (
            <p className="p-6 text-gray-500">
              لا توجد منتجات مسجلة لهذا الطلب.
            </p>
          ) : (
            <table className="w-full min-w-[650px] text-right text-sm">
              <thead className="bg-[#faf6f3] text-gray-600">
                <tr>
                  <th className="p-4">المنتج</th>
                  <th className="p-4">الخيارات</th>
                  <th className="p-4">الكمية</th>
                  <th className="p-4">سعر الوحدة</th>
                  <th className="p-4">الإجمالي</th>
                </tr>
              </thead>

              <tbody>
                {(items as OrderItem[]).map((item) => (
                  <tr
                    key={item.id}
                    className="border-t border-[#eee5df]"
                  >
                    <td className="p-4 font-semibold">
                      {item.product_name}
                    </td>
                    <td className="p-4">
                      {formatVariant(item.variant)}
                    </td>
                    <td className="p-4">{item.quantity}</td>
                    <td className="p-4">{item.unit_price} ر.س</td>
                    <td className="p-4 font-semibold">
                      {item.line_total} ر.س
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="rounded-2xl border border-[#eee5df] bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-[#6b4c45]">
            ملخص المبالغ
          </h2>

          <div className="space-y-3 text-sm">
            <p>
              قيمة المنتجات: {order.total_before_shipping} ر.س
            </p>
            <p>
              رسوم الشحن:{" "}
              {order.shipping_fee ?? "غير محدد"}
              {order.shipping_fee !== null ? " ر.س" : ""}
            </p>
            <p className="border-t border-[#eee5df] pt-4 text-lg font-bold text-[#6b4c45]">
              الإجمالي مع الشحن:{" "}
              {order.total_before_shipping +
                (order.shipping_fee ?? 0)}{" "}
              ر.س
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main dir="rtl" className="min-h-screen bg-[#faf6f3] p-6">
          جارٍ تحميل تفاصيل الطلب...
        </main>
      }
    >
      <OrderDetails params={params} />
    </Suspense>
  );
}
