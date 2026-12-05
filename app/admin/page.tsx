
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/supabase/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import AdminOrders from "./AdminOrders";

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

        {error ? (
          <p className="rounded-xl bg-white p-6 text-red-600">
            تعذر تحميل الطلبات.
          </p>
        ) : (
          <AdminOrders initialOrders={orders ?? []} />
        )}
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
