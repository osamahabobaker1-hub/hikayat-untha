
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { Price } from "@/components/SarSymbol";

const WHATSAPP_NUMBER = "966536643637";

const countries = [
  "السعودية",
  "الإمارات",
  "الكويت",
  "قطر",
  "البحرين",
  "عُمان",
];
const countryCodes: Record<string, string> = {
  السعودية: "966",
  الإمارات: "971",
  الكويت: "965",
  قطر: "974",
  البحرين: "973",
  عُمان: "968",
};

function normalizePhone(phone: string, country: string) {
  const code = countryCodes[country] || "966";

  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith(code)) {
    digits = digits.slice(code.length);
  }

  digits = digits.replace(/^0+/, "");

  return `+${code}${digits}`;
}

function cleanText(value: string) {
  return value
    .trim()
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, number) =>
      String.fromCodePoint(parseInt(number, 10))
    );
}

export default function CheckoutPage() {
  const {
    cart,
    cartCount,
    cartTotal,
    isLoaded,
  } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("السعودية");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("تحويل بنكي");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  function handleCountryChange(value: string) {
    setCountry(value);

    if (value !== "السعودية") {
      setPayment("تحويل بنكي");
    }
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("سلتك فارغة، أضيفي منتجات أولاً.");
      return;
    }

    if (
      !name.trim() ||
      !phone.trim() ||
      !city.trim() ||
      !district.trim() ||
      !address.trim()
    ) {
      setError("يرجى تعبئة جميع البيانات المطلوبة.");
      return;
    }

    if (phone.trim().replace(/[\s+()-]/g, "").length < 7) {
      setError("يرجى التأكد من رقم الهاتف.");
      return;
    }

    if (
      country !== "السعودية" &&
      payment !== "تحويل بنكي"
    ) {
      setError("طريقة الدفع المختارة غير متاحة لهذه الدولة.");
      return;
    }
const customerPhone = normalizePhone(phone, country);

const orderItems = cart
  .map((item, index) => {
    const lineTotal = item.product.price * item.quantity;

    return `${index + 1}- ${item.product.name}
الكمية: ${item.quantity}
سعر القطعة: ${item.product.price} ريال
الإجمالي: ${lineTotal} ريال`;
  })
  .join("\n\n");

const orderMessage = `
طلب جديد من متجر حكاية أنثى

------------------------
تفاصيل المنتجات
------------------------

${orderItems}

------------------------
ملخص الحساب
------------------------

عدد القطع: ${cartCount}
قيمة المنتجات: ${cartTotal} ريال
الشحن: يحدد لاحقاً حسب المدينة والدولة
الإجمالي قبل الشحن: ${cartTotal} ريال

------------------------
بيانات العميلة
------------------------

الاسم: ${cleanText(name)}
رقم الهاتف: ${customerPhone}
الدولة: ${country}
المدينة: ${cleanText(city)}
الحي: ${cleanText(district)}
العنوان بالتفصيل: ${cleanText(address)}

------------------------
طريقة الدفع
------------------------

${payment}

ملاحظات إضافية:
${cleanText(notes) || "لا توجد"}

------------------------

يرجى تأكيد توفر المنتجات وتكلفة الشحن وإرسال تفاصيل إتمام الطلب.

حكاية أنثى - حكاية تهدى بحب.
`.trim();

const whatsappUrl =
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderMessage)}`;

window.open(whatsappUrl, "_blank", "noopener,noreferrer");

  }


  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF7F3] text-[#A96F80]">
        جارٍ تجهيز طلبك... ♡
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF7F3] px-5 text-center">
        <div className="max-w-md rounded-3xl bg-white p-10 shadow-sm">
          <span className="text-5xl">🛍️</span>
          <h1 className="mt-5 text-2xl font-bold text-[#654D53]">
            سلتك فارغة
          </h1>
          <p className="mt-3 text-sm leading-7 text-[#9B8587]">
            اختاري هداياك أولاً، ثم عودي لإتمام طلبك.
          </p>
          <Link
            href="/#products"
            className="mt-7 inline-block rounded-full bg-[#B9788C] px-8 py-3 text-sm font-semibold text-white"
          >
            اكتشفي المنتجات
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF7F3] px-5 py-10 text-[#45363A]">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <Link
          href="/cart"
          className="text-sm text-[#A96F80] transition hover:text-[#795F66]"
        >
          ← العودة إلى السلة
        </Link>

        <div className="mb-10 mt-8 text-center">
          <span className="text-3xl text-[#C58B9C]">♡</span>

          <h1 className="mt-3 text-3xl font-bold text-[#654D53]">
            إتمام طلبك
          </h1>

          <p className="mt-3 text-sm text-[#9B8587]">
            بقيت خطوات بسيطة لتصل هديتك إلى من تحبين
          </p>

          {/* Progress */}
          <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-3">
            <div className="flex items-center gap-2 text-xs text-[#B9788C]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B9788C] text-white">
                ✓
              </span>
              السلة
            </div>

            <div className="h-px w-12 bg-[#D9B8C1]" />

            <div className="flex items-center gap-2 text-xs font-bold text-[#B9788C]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5DDE3]">
                2
              </span>
              بيانات الطلب
            </div>

            <div className="h-px w-12 bg-[#E8D6D9]" />

            <div className="flex items-center gap-2 text-xs text-[#B9AAAB]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0EAE8]">
                3
              </span>
              التأكيد
            </div>
          </div>
        </div>

        <form
          onSubmit={submitOrder}
          className="grid items-start gap-7 lg:grid-cols-[1fr_360px]"
        >

          {/* Customer Details */}
          <div className="space-y-6">

            <section className="rounded-3xl border border-[#EFE3E0] bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-7">
                <span className="text-xs text-[#B78A62]">
                  YOUR INFORMATION
                </span>
                <h2 className="mt-2 text-xl font-bold text-[#654D53]">
                  بياناتك الشخصية
                </h2>
                <p className="mt-2 text-xs text-[#9B8587]">
                  نحتاج هذه المعلومات لتنسيق توصيل هديتك.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-[#795F66]">
                    الاسم الكامل *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتبي اسمك الكامل"
                    className="w-full rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none transition placeholder:text-[#B9AAAB] focus:border-[#C58B9C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-[#795F66]">
                    رقم الهاتف / واتساب *
                  </label>
                  <input
                    required
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+966 5XXXXXXXX"
                    className="w-full rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-left text-sm outline-none transition placeholder:text-[#B9AAAB] focus:border-[#C58B9C]"
                  />
                  <p className="mt-2 text-[10px] text-[#A28D8F]">
                    اكتبي مفتاح الدولة مع رقمك إن أمكن.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#795F66]">
                    الدولة *
                  </label>
                  <select
                    required
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none focus:border-[#C58B9C]"
                  >
                    {countries.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#795F66]">
                    المدينة *
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="مثال: الرياض"
                    className="w-full rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none focus:border-[#C58B9C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-[#795F66]">
                    الحي *
                  </label>
                  <input
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="اسم الحي"
                    className="w-full rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none focus:border-[#C58B9C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-[#795F66]">
                    العنوان بالتفصيل *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الشارع، رقم المبنى، أقرب علامة مميزة..."
                    className="w-full resize-y rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none transition placeholder:text-[#B9AAAB] focus:border-[#C58B9C]"
                  />
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="rounded-3xl border border-[#EFE3E0] bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-6">
                <span className="text-xs text-[#B78A62]">
                  PAYMENT METHOD
                </span>
                <h2 className="mt-2 text-xl font-bold text-[#654D53]">
                  طريقة الدفع
                </h2>
                <p className="mt-2 text-xs text-[#9B8587]">
                  اختاري الطريقة المناسبة لكِ.
                </p>
              </div>

              <div className="space-y-3">

                <label
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${
                    payment === "تحويل بنكي"
                      ? "border-[#C58B9C] bg-[#FDF6F8]"
                      : "border-[#EFE3E0] hover:bg-[#FBF9F7]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="تحويل بنكي"
                    checked={payment === "تحويل بنكي"}
                    onChange={(e) => setPayment(e.target.value)}
                    className="accent-[#B9788C]"
                  />

                  <span className="text-2xl">🏦</span>

                  <span className="flex-1">
                    <span className="block text-sm font-bold text-[#795F66]">
                      تحويل بنكي
                    </span>
                    <span className="mt-1 block text-xs text-[#9B8587]">
                      ستصلك تفاصيل التحويل عبر واتساب.
                    </span>
                  </span>

                  {payment === "تحويل بنكي" && (
                    <span className="text-[#B9788C]">✓</span>
                  )}
                </label>

                {country === "السعودية" && (
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 transition ${
                      payment === "الدفع عند الاستلام"
                        ? "border-[#C58B9C] bg-[#FDF6F8]"
                        : "border-[#EFE3E0] hover:bg-[#FBF9F7]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="الدفع عند الاستلام"
                      checked={payment === "الدفع عند الاستلام"}
                      onChange={(e) => setPayment(e.target.value)}
                      className="accent-[#B9788C]"
                    />

                    <span className="text-2xl">📦</span>

                    <span className="flex-1">
                      <span className="block text-sm font-bold text-[#795F66]">
                        الدفع عند الاستلام
                      </span>
                      <span className="mt-1 block text-xs text-[#9B8587]">
                        متاح للطلبات داخل السعودية.
                      </span>
                    </span>

                    {payment === "الدفع عند الاستلام" && (
                      <span className="text-[#B9788C]">✓</span>
                    )}
                  </label>
                )}
              </div>

              <div className="mt-5 rounded-xl bg-[#FBF7F3] p-4 text-xs leading-7 text-[#947F83]">
                ♡ لن يتم طلب أي بيانات بنكية هنا. ستتواصل معكِ حكاية أنثى
                لتأكيد تفاصيل الدفع والشحن بعد إرسال الطلب.
              </div>
            </section>

            {/* Notes */}
            <section className="rounded-3xl border border-[#EFE3E0] bg-white p-5 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#654D53]">
                ملاحظات إضافية
              </h2>
              <p className="mt-2 text-xs text-[#9B8587]">
                هل لديكِ تعليمات خاصة بالتوصيل أو تغليف الهدية؟
              </p>

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اكتبي ملاحظاتك هنا (اختياري)"
                className="mt-4 w-full resize-y rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none transition placeholder:text-[#B9AAAB] focus:border-[#C58B9C]"
              />
            </section>
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-3xl border border-[#EFE3E0] bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-24">

            <span className="text-xs text-[#B78A62]">
              YOUR ORDER
            </span>

            <h2 className="mt-2 text-xl font-bold text-[#654D53]">
              ملخص طلبك
            </h2>

            <div className="mt-6 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center gap-3"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-16 w-16 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#795F66]">
                      {item.product.name}
                    </p>
                    <p className="mt-1 text-[10px] text-[#A28D8F]">
                      الكمية: {item.quantity}
                    </p>
                  </div>

                  <span className="text-xs font-bold text-[#B9788C]">
                    <Price
                      amount={item.product.price * item.quantity}
                      size={12}
                    />
                  </span>
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-dashed border-[#E8D6D9]" />

            <div className="flex justify-between text-sm text-[#8D7C7F]">
              <span>عدد القطع</span>
              <span>{cartCount}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm text-[#8D7C7F]">
              <span>قيمة المنتجات</span>
              <Price amount={cartTotal} size={13} />
            </div>

            <div className="mt-4 flex justify-between text-sm text-[#8D7C7F]">
              <span>الشحن</span>
              <span>يُحدد لاحقاً</span>
            </div>

            <div className="my-6 border-t border-dashed border-[#E8D6D9]" />

            <div className="flex items-center justify-between">
              <span className="font-bold text-[#654D53]">
                المجموع قبل الشحن
              </span>
              <span className="text-lg font-bold text-[#B9788C]">
                <Price amount={cartTotal} size={17} />
              </span>
            </div>

            <p className="mt-4 text-[10px] leading-6 text-[#A28D8F]">
              المبلغ أعلاه لا يشمل الشحن. سيتم تأكيد تكلفة التوصيل
              معكِ قبل اعتماد الطلب.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-6 text-red-600"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-[#B9788C] py-4 text-sm font-bold text-white shadow-lg shadow-[#B9788C]/20 transition hover:-translate-y-0.5 hover:bg-[#A7667C] active:scale-[0.98]"
            >
              تأكيد الطلب عبر واتساب ♡
            </button>

            <p className="mt-4 text-center text-[10px] leading-6 text-[#A28D8F]">
              لن يتم إرسال طلبك حتى تضغطي على زر التأكيد أعلاه.
            </p>
          </aside>
        </form>

        <div className="mt-10 text-center">
          <p className="text-xs text-[#A28D8F]">
            حكاية أنثى · حكاية تُهدى بحب ♡
          </p>
        </div>
      </div>
    </main>
  );

}
