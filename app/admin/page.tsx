
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/supabase/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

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

async function AdminContent() {
  await connection();

  const authorized = await isAdmin();

  if (!authorized) {
    redirect("/login");
  }

  const { data: orders, error } = await supabaseAdmin
    .from("orders")
    .select(
      "id, order_number, customer_name, customer_phone, country, city, total_before_shipping, shipping_fee, status, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Admin orders error:", error);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#faf6f3] p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-bold text-[#6b4c45]">
          إدارة متجر حكاية أنثى
        </h1>

        <p className="mt-3 mb-8 text-gray-600">
          مرحبًا بك في لوحة الإدارة.
        </p>

        <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm border border-[#eee5df]">
          <p className="text-sm text-gray-500">إجمالي الطلبات</p>
          <p className="mt-2 text-3xl font-bold text-[#6b4c45]">
            {orders?.length ?? 0}
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#eee5df] bg-white shadow-sm">
          <h2 className="border-b border-[#eee5df] p-5 font-bold text-[#6b4c45]">
            أحدث الطلبات
          </h2>

          {error ? (
            <p className="p-6 text-red-600">
              تعذر تحميل الطلبات.
            </p>
          ) : !orders?.length ? (
            <p className="p-6 text-gray-500">
              لا توجد طلبات حتى الآن.
            </p>
          ) : (
            <table className="w-full min-w-[950px] text-right text-sm">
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
                </tr>
              </thead>

              <tbody>
                {orders.map((order: Order) => (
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
                        : order.status}
                    </td>
                    <td className="p-4">
                      {new Date(order.created_at).toLocaleDateString(
                        "ar-SA"
                      )}
                    </td>
                    <td className="p-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-block rounded-lg bg-[#9b7168] px-4 py-2 text-white transition hover:bg-[#805a52]"
                      >
                        عرض التفاصيل
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main dir="rtl" className="min-h-screen bg-[#faf6f3] p-6">
          جارٍ تحميل لوحة الإدارة...
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
