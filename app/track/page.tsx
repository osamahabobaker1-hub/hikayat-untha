
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type OrderStatus =
  | "pending_confirmation"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

type TrackedOrder = {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
};

const STATUS_STEPS = [
  {
    id: "pending_confirmation",
    title: "بانتظار تأكيد الطلب",
    description: "استلمنا طلبك ونعمل على مراجعته",
  },
  {
    id: "confirmed",
    title: "تم تأكيد الطلب",
    description: "تم تأكيد طلبك بنجاح",
  },
  {
    id: "preparing",
    title: "جاري تجهيز الطلب",
    description: "نعمل على تجهيز طلبك بعناية",
  },
  {
    id: "shipped",
    title: "تم شحن الطلب",
    description: "طلبك في الطريق إليك",
  },
  {
    id: "delivered",
    title: "تم توصيل الطلب",
    description: "نتمنى أن تستمتعي بطلبك",
  },
] as const;

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function trackOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setOrder(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({
        orderNumber: orderNumber.trim().toUpperCase(),
        phone: phone.trim(),
      });

      const response = await fetch(`/api/track?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "تعذر العثور على الطلب");
      }

      setOrder(data.order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حدث خطأ، يرجى المحاولة مرة أخرى."
      );
    } finally {
      setLoading(false);
    }
  }

  const isCancelled = order?.status === "cancelled";

  const currentStep = STATUS_STEPS.findIndex(
    (step) => step.id === order?.status
  );

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#fcf8f6] px-4 py-12 text-[#55434b]"
    >
      <div className="mx-auto max-w-xl">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="text-sm text-[#a77c8c] transition hover:text-[#805568]"
          >
            العودة إلى المتجر
          </Link>

          <div className="mt-8 text-4xl">♡</div>

          <h1 className="mt-3 text-3xl font-bold text-[#805568]">
            تتبع طلبك
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#927c84]">
            يسعدنا أنك اخترتِ حكاية أنثى.
            <br />
            أدخلي بيانات طلبك لمعرفة آخر تحديث لحالته.
          </p>
        </div>
        <div className="mb-5 rounded-2xl border border-[#f0e3e5] bg-[#fff9fa] p-5">
  <h2 className="mb-3 font-bold text-[#805568]">
    كيف تتبعين طلبك؟ ♡
  </h2>

              <div className="space-y-3 text-sm leading-7 text-[#927c84]">
                <p>
                1. بعد إتمام الطلب، ستحصلين على رقم طلب خاص بك.
              </p>

               <p>
             2. أدخلي رقم الطلب الموجود في رسالة تأكيد الطلب.
              </p>

               <p>
              3. اكتبي رقم الجوال الذي استخدمتِه عند الطلب، مع مفتاح الدولة.
              </p>

                <p>
                4. اضغطي على «تتبع الطلب» لمعرفة آخر تحديث وحالة طلبك.
              </p>
           </div>

           <p className="mt-3 border-t border-[#f0e3e5] pt-3 text-xs text-[#a77c8c]">
           ملاحظة: يجب إدخال رقم الطلب ورقم الجوال الصحيحين حتى تظهر بيانات طلبك.
          </p>
        </div>
        <section className="rounded-3xl border border-[#f0e3e5] bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={trackOrder} className="space-y-5">
            <div>
              <label
                htmlFor="orderNumber"
                className="mb-2 block text-sm font-semibold"
              >
                رقم الطلب
              </label>

              <input
                id="orderNumber"
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="HA-YYMMDD-1234"
                dir="ltr"
                className="w-full rounded-xl border border-[#eadde1] bg-[#fdfafb] px-4 py-3 text-left outline-none transition focus:border-[#bd91a2] focus:ring-2 focus:ring-[#bd91a2]/15"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold"
              >
                رقم الجوال المستخدم في الطلب
              </label>

              <input
                id="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+9665XXXXXXXX"
                dir="ltr"
                className="w-full rounded-xl border border-[#eadde1] bg-[#fdfafb] px-4 py-3 text-left outline-none transition focus:border-[#bd91a2] focus:ring-2 focus:ring-[#bd91a2]/15"
              />

              <p className="mt-2 text-xs text-[#a18e95]">
                اكتبي الرقم بنفس الصيغة التي استخدمتها عند إتمام الطلب، مع رمز الدولة.
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#a77c8c] px-5 py-3.5 font-semibold text-white transition hover:bg-[#906477] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "جاري البحث..." : "تتبع الطلب"}
            </button>
          </form>
        </section>

        {order && (
          <section className="mt-6 rounded-3xl border border-[#f0e3e5] bg-white p-6 shadow-sm sm:p-8">
            <div className="text-center">
              <p className="text-sm text-[#a18e95]">رقم الطلب</p>

              <p
                dir="ltr"
                className="mt-1 text-xl font-bold text-[#805568]"
              >
                {order.orderNumber}
              </p>

              <p className="mt-2 text-xs text-[#a18e95]">
                تاريخ الطلب:{" "}
                {new Date(order.createdAt).toLocaleDateString("ar-SA")}
              </p>
            </div>

            <div className="my-6 h-px bg-[#f0e3e5]" />

            {isCancelled ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center">
                <div className="text-3xl">✕</div>
                <h2 className="mt-3 text-lg font-bold text-red-700">
                  تم إلغاء الطلب
                </h2>
                <p className="mt-2 text-sm text-red-600">
                  تم إلغاء هذا الطلب. يمكنك التواصل معنا للاستفسار.
                </p>
              </div>
            ) : (
              <>
                <h2 className="mb-6 text-center text-lg font-bold text-[#805568]">
                  حالة طلبك
                </h2>

                <div className="space-y-6">
                  {STATUS_STEPS.map((step, index) => {
                    const completed = index <= currentStep;
                    const active = index === currentStep;

                    return (
                      <div key={step.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                              completed
                                ? "border-[#a77c8c] bg-[#a77c8c] text-white"
                                : "border-[#eadde1] bg-white text-[#b9a7ad]"
                            }`}
                          >
                            {completed ? "✓" : index + 1}
                          </div>

                          {index !== STATUS_STEPS.length - 1 && (
                            <div
                              className={`mt-1 min-h-8 w-0.5 flex-1 ${
                                index < currentStep
                                  ? "bg-[#a77c8c]"
                                  : "bg-[#eadde1]"
                              }`}
                            />
                          )}
                        </div>

                        <div className="pb-2">
                          <h3
                            className={`font-semibold ${
                              active
                                ? "text-[#805568]"
                                : completed
                                  ? "text-[#927c84]"
                                  : "text-[#b9a7ad]"
                            }`}
                          >
                            {step.title}
                          </h3>

                          <p className="mt-1 text-sm text-[#a18e95]">
                            {step.description}
                          </p>

                          {active && (
                            <span className="mt-2 inline-block rounded-full bg-[#f8edf1] px-3 py-1 text-xs font-semibold text-[#906477]">
                              الحالة الحالية
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("orderNumber")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
              className="mt-8 w-full rounded-xl border border-[#eadde1] py-3 text-sm font-semibold text-[#906477] transition hover:bg-[#fcf5f7]"
            >
              تحديث حالة الطلب
            </button>
          </section>
        )}

        <p className="mt-8 text-center text-xs text-[#b09da4]">
          حكاية أنثى — صُنعت بكل حب ♡
        </p>
      </div>
    </main>
  );
}
