
"use client";

import { useState } from "react";
import Link from "next/link";

type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  country: string;
  city: string;
  total_before_shipping: number;
  shipping_fee: number | null;
  status: string;
  created_at: string;
};

export default function AdminOrders({
  initialOrders,
}: {
  initialOrders: Order[];
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function deleteOrder(order: Order) {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف الطلب ${order.order_number} للعميل ${order.customer_name}؟\n\nلا يمكن التراجع عن هذا الحذف.`
    );

    if (!confirmed) return;

    setDeletingId(order.id);
    setMessage("");

    try {
      const response = await fetch("/api/admin", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId: order.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "تعذر حذف الطلب.");
      }

      setOrders((current) =>
        current.filter((item) => item.id !== order.id)
      );

      setMessage(`تم حذف الطلب ${order.order_number} بنجاح.`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء حذف الطلب."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <div className="mb-6 rounded-2xl border border-[#eee5df] bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">إجمالي الطلبات</p>
        <p className="mt-2 text-3xl font-bold text-[#6b4c45]">
          {orders.length}
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-xl border border-[#eee5df] bg-white p-4 text-sm text-[#6b4c45]">
          {message}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#eee5df] bg-white shadow-sm">
        <h2 className="border-b border-[#eee5df] p-5 font-bold text-[#6b4c45]">
          أحدث الطلبات
        </h2>

        {!orders.length ? (
          <p className="p-6 text-gray-500">
            لا توجد طلبات حتى الآن.
          </p>
        ) : (
          <table className="w-full min-w-[1050px] text-right text-sm">
            <thead className="bg-[#faf6f3] text-gray-600">
              <tr>
                <th className="p-4">رقم الطلب</th>
                <th className="p-4">العميل</th>
                <th className="p-4">رقم الجوال</th>
                <th className="p-4">المدينة</th>
                <th className="p-4">المبلغ</th>
                <th className="p-4">الحالة</th>
                <th className="p-4">التاريخ</th>
                <th className="p-4">التفاصيل</th>
                <th className="p-4">حذف</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-t border-[#eee5df]"
                >
                  <td className="p-4 font-semibold text-[#6b4c45]">
                    {order.order_number}
                  </td>

                  <td className="p-4">{order.customer_name}</td>

                  <td className="p-4" dir="ltr">
                    {order.customer_phone}
                  </td>

                  <td className="p-4">{order.city}</td>

                  <td className="p-4">
                    {order.total_before_shipping} ر.س
                  </td>

                  <td className="p-4">
                    {order.status === "pending_confirmation"
                      ? "بانتظار التأكيد"
                      : order.status === "confirmed"
                        ? "تم التأكيد"
                        : order.status === "preparing"
                          ? "قيد التجهيز"
                          : order.status === "shipped"
                            ? "تم الشحن"
                            : order.status === "delivered"
                              ? "تم التسليم"
                              : order.status === "cancelled"
                                ? "ملغي"
                                : order.status}
                  </td>

                  <td className="p-4">
                    {new Date(order.created_at).toLocaleDateString("ar-SA")}
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="inline-block rounded-lg bg-[#9b7168] px-4 py-2 text-white transition hover:bg-[#805a52]"
                    >
                      عرض التفاصيل
                    </Link>
                  </td>

                  <td className="p-4">
                    <button
                      type="button"
                      disabled={deletingId !== null}
                      onClick={() => deleteOrder(order)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === order.id ? "جارٍ الحذف..." : "حذف"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
