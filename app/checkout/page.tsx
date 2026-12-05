
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  useCart,
  getCartItemUnitPrice,
} from "@/context/CartContext";
import { Price } from "@/components/SarSymbol";

/* =====================================================================
   بيانات الحساب البنكي والواتساب
   ===================================================================== */

const BANK_DETAILS = {
  bankName: "مصرف الراجحي",
  accountName: "علي صالح عبود",
  accountNumber: "201608010070941",
  iban: "SA1480000201608010070941",
  businessNumber: "4031279174",
};

const SHIPPING_BY_COUNTRY: Record<string, number | null> = {
  السعودية: 30,
  الإمارات: null,
  الكويت: null,
  قطر: null,
  البحرين: null,
  عُمان: null,
};

const DELIVERY_SLOTS = ["صباحاً", "عصراً", "مساءً"];

const MESSAGE_TEMPLATES = [
  {
    label: "مولود جديد",
    text: "ألف مبروك المولود الجديد، جعله الله قرة عين لكم وبارك لكم فيه.",
  },
  {
    label: "تخرج",
    text: "مبارك التخرج، فخورون بإنجازك، وبداية موفقة لكل ما هو قادم.",
  },
  {
    label: "رمضان",
    text: "رمضان كريم، تقبل الله منا ومنكم صالح الأعمال.",
  },
  {
    label: "عيد",
    text: "كل عام وأنتم بخير، عيدكم مبارك وأيامكم سعيدة.",
  },
  {
    label: "شكر",
    text: "شكراً من القلب، هذه هدية صغيرة بحجم امتناني.",
  },
];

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

const SAUDI_CITIES = [
  "الرياض",
  "جدة",
  "مكة المكرمة",
  "المدينة المنورة",
  "الدمام",
  "الخبر",
  "الظهران",
  "الأحساء",
  "القطيف",
  "الجبيل",
  "الطائف",
  "بريدة",
  "عنيزة",
  "حائل",
  "تبوك",
  "أبها",
  "خميس مشيط",
  "نجران",
  "جازان",
  "ينبع",
  "الخرج",
  "الباحة",
  "عرعر",
  "سكاكا",
];

const OTHER_CITY = "مدينة أخرى";

const inputClass =
  "w-full rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] px-4 py-3 text-sm outline-none transition placeholder:text-[#B9AAAB] focus:border-[#C58B9C]";

function normalizePhone(phone: string, country: string) {
  const code = countryCodes[country] || "966";
  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith(code)) digits = digits.slice(code.length);
  digits = digits.replace(/^0+/, "");

  return `+${code}${digits}`;
}

function isValidPhone(phone: string, country: string) {
  const digits = normalizePhone(phone, country).replace("+", "");

  if (country === "السعودية") {
    return /^9665\d{8}$/.test(digits);
  }

  return digits.length >= 9 && digits.length <= 15;
}

function isValidAnyPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function generateUUID() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function Section({
  eyebrow,
  title,
  hint,
  children,
}: {
  eyebrow: string;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-[#EFE3E0] bg-white p-5 shadow-sm sm:p-8">
      <div className="mb-6">
        <span className="text-xs text-[#B78A62]">{eyebrow}</span>
        <h2 className="mt-2 text-xl font-bold text-[#654D53]">
          {title}
        </h2>
        {hint && (
          <p className="mt-2 text-xs text-[#9B8587]">{hint}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function Field({
  id,
  label,
  required,
  hint,
  className = "",
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-semibold text-[#795F66]"
      >
        {label}
        {required && " *"}
      </label>

      {children}

      {hint && (
        <p className="mt-2 text-[10px] text-[#A28D8F]">{hint}</p>
      )}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-right transition ${
        checked
          ? "border-[#C58B9C] bg-[#FDF6F8]"
          : "border-[#EFE3E0] hover:bg-[#FBF9F7]"
      }`}
    >
      <span>
        <span className="block text-sm font-bold text-[#795F66]">
          {label}
        </span>

        {hint && (
          <span className="mt-1 block text-xs text-[#9B8587]">
            {hint}
          </span>
        )}
      </span>

      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#B9788C]" : "bg-[#E3D6D8]"
        }`}
      >
        <span
          className={`absolute right-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? "-translate-x-5" : ""
          }`}
        />
      </span>
    </button>
  );
}

export default function CheckoutPage() {
  const { cart, cartCount, cartTotal, isLoaded, clearCart } = useCart();

  // بيانات العميلة
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  // الإهداء
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [hideSender, setHideSender] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");

  // التوصيل
  const [country, setCountry] = useState("السعودية");
  const [city, setCity] = useState("");
  const [cityOther, setCityOther] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [shortAddress, setShortAddress] = useState("");
  const [mapLink, setMapLink] = useState("");

  const [deliveryMode, setDeliveryMode] = useState<"asap" | "scheduled">(
    "asap"
  );
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);

  // النسخ والتحميل
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notes, setNotes] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");

  const [submitted, setSubmitted] = useState<{
    ref: string;
    url: string;
    totalAmount: number;
  } | null>(null);

  const errorRef = useRef<HTMLDivElement>(null);
  const idempotencyKeyRef = useRef<string>("");

  useEffect(() => {
    idempotencyKeyRef.current = generateUUID();
  }, []);

  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [error]);

  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    setMinDate(toISODate(date));
  }, []);

  const isSaudi = country === "السعودية";
  const baseShipping = SHIPPING_BY_COUNTRY[country] ?? null;
  const shipping: number | null = baseShipping;
  const total = round2(cartTotal + (shipping ?? 0));

  function copyToClipboard(text: string, fieldName: string) {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  }

  function handleCountryChange(value: string) {
    setCountry(value);
    setCity("");
    setCityOther("");
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("سلتك فارغة، أضيفي منتجات أولاً.");
      return;
    }

    const finalCity = city === OTHER_CITY ? cityOther : city;

    if (!name.trim() || !phone.trim()) {
      setError("يرجى كتابة اسمك ورقم جوالك.");
      return;
    }

    if (!isValidPhone(phone, country)) {
      setError(
        isSaudi
          ? "رقم الجوال غير صحيح. اكتبيه بهذا الشكل: 05XXXXXXXX"
          : "يرجى التأكد من رقم الهاتف."
      );
      return;
    }

    if (isGift) {
      if (!recipientName.trim() || !recipientPhone.trim()) {
        setError("يرجى كتابة اسم المُهدى إليه ورقم جواله.");
        return;
      }

      if (!isValidAnyPhone(recipientPhone)) {
        setError("رقم جوال المُهدى إليه غير صحيح.");
        return;
      }
    }

    if (!finalCity.trim() || !district.trim() || !address.trim()) {
      setError("يرجى تعبئة المدينة والحي والعنوان بالتفصيل.");
      return;
    }

    if (
      isSaudi &&
      shortAddress.trim() &&
      !/^[A-Za-z]{4}\d{4}$/.test(shortAddress.trim())
    ) {
      setError(
        "العنوان الوطني المختصر يتكون من 4 أحرف و4 أرقام، مثل: ABCD1234"
      );
      return;
    }

    if (mapLink.trim() && !/^https?:\/\//i.test(mapLink.trim())) {
      setError("رابط الموقع يجب أن يبدأ بـ https://");
      return;
    }

    if (deliveryMode === "scheduled" && !deliveryDate) {
      setError("يرجى اختيار تاريخ التوصيل.");
      return;
    }

    if (!agree) {
      setError("يرجى الموافقة على الشروط وسياسة الاستبدال والاسترجاع.");
      return;
    }

    setIsSubmitting(true);

    try {
      const normalizedCustomerPhone = normalizePhone(phone, country);

      const normalizedRecipientPhone = isGift
        ? normalizePhone(recipientPhone, country)
        : "";

      const apiPayload = {
        name: name.trim(),
        phone: normalizedCustomerPhone,
        country,
        city: finalCity.trim(),
        district: district.trim(),
        address: address.trim(),
        isGift,
        recipientName: isGift ? recipientName.trim() : "",
        recipientPhone: isGift ? normalizedRecipientPhone : "",
        hideSender: isGift && hideSender,
        giftMessage: isGift ? giftMessage.trim() : "",
        shortAddress: shortAddress.trim().toUpperCase(),
        mapLink: mapLink.trim(),
        deliveryMode,
        deliveryDate: deliveryMode === "scheduled" ? deliveryDate : "",
        deliverySlot: deliveryMode === "scheduled" ? deliverySlot : "",
        payment: "تحويل بنكي",
        notes: notes.trim(),
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          options: item.options ?? {},
        })),
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify(apiPayload),
      });

      const rawText = await response.text();

      let resData: {
        error?: string;
        orderNumber?: string;
        whatsappUrl?: string;
      } = {};

      if (rawText) {
        try {
          resData = JSON.parse(rawText);
        } catch {
          throw new Error(
            `رد غير صالح من الخادم (رمز الحالة: ${response.status}).`
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          resData.error ||
            `تعذر حفظ الطلب حالياً (رمز الحالة: ${response.status}).`
        );
      }

      if (!resData.orderNumber || !resData.whatsappUrl) {
        throw new Error(
          "استجابة الخادم ناقصة ولم تتضمن رقم الطلب أو رابط الواتساب."
        );
      }

      clearCart();

      setSubmitted({
        ref: resData.orderNumber,
        url: resData.whatsappUrl,
        totalAmount: total,
      });

      window.open(resData.whatsappUrl, "_blank", "noopener,noreferrer");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "تعذر إكمال طلبك حالياً. يرجى المحاولة مرة أخرى.";

      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF7F3] text-[#A96F80]">
        جارٍ تجهيز طلبك... ♡
      </main>
    );
  }

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF7F3] px-5 py-10 text-center">
        <div className="w-full max-w-md rounded-3xl border border-[#EFE3E0] bg-white p-8 shadow-sm sm:p-10">
          <span className="text-4xl text-[#C58B9C]">♡</span>

          <h1 className="mt-4 text-2xl font-bold text-[#654D53]">
            تم تسجيل طلبك بنجاح!
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#8D7C7F]">
            فتحنا لك محادثة الواتساب. يرجى إرسال تفاصيل الطلب مع{" "}
            <span className="font-bold text-[#795F66]">
              صورة إيصال التحويل
            </span>{" "}
            ليبدأ التجهيز مباشرة.
          </p>

          <div className="mt-6 space-y-2 rounded-2xl border border-[#E8D6D9] bg-[#FBF7F3] p-4 text-right text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
                   <span className="text-[#9B8587]">رقم الطلب:</span>

                      <div className="flex items-center gap-3">
                        <span dir="ltr" className="font-bold text-[#B9788C]">
                      {submitted.ref}
                     </span>

                      <Link
                      href="/track"
                      className="rounded-lg bg-[#F5DDE3] px-3 py-2 text-[11px] font-bold text-[#A96F80] transition hover:bg-[#E8C2CC]"
                    >
                  تتبع طلبك
                </Link>
            </div>
            </div>

            <div className="flex justify-between">
              <span className="text-[#9B8587]">المبلغ المطلوب:</span>
              <span className="font-bold text-[#654D53]">
                <Price amount={submitted.totalAmount} size={13} />
              </span>
            </div>

            <div className="flex justify-between border-t border-dashed border-[#E8D6D9] pt-2">
              <span className="text-[#9B8587]">طريقة الدفع:</span>
              <span className="font-medium text-[#795F66]">
                تحويل بنكي ({BANK_DETAILS.bankName})
              </span>
            </div>
          </div>

          <a
            href={submitted.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 block rounded-xl bg-[#B9788C] py-4 text-sm font-bold text-white shadow-lg shadow-[#B9788C]/20 transition hover:bg-[#A7667C]"
          >
            الانتقال للواتساب لإرسال الإيصال ←
          </a>

          <Link
            href="/"
            className="mt-4 inline-block text-sm text-[#A96F80] transition hover:text-[#795F66]"
          >
            العودة إلى المتجر
          </Link>
        </div>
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
        </div>

        {error && (
          <div
            ref={errorRef}
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={submitOrder}
          className="grid items-start gap-7 lg:grid-cols-[1fr_380px]"
        >
          <div className="space-y-6">
            {/* بيانات العميلة */}
            <Section
              eyebrow="YOUR INFORMATION"
              title="بياناتك الشخصية"
              hint="نستخدمها لتأكيد الطلب والتواصل معك."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  id="name"
                  label="الاسم الكامل"
                  required
                  className="sm:col-span-2"
                >
                  <input
                    id="name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتبي اسمك الكامل"
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="phone"
                  label="رقم الجوال / واتساب"
                  required
                  hint={
                    isSaudi
                      ? "مثال: 0501234567"
                      : "اكتبي مفتاح الدولة مع رقمك إن أمكن."
                  }
                >
                  <input
                    id="phone"
                    required
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XXXXXXXX"
                    className={`${inputClass} text-left`}
                  />
                </Field>
              </div>
            </Section>

            {/* الإهداء */}
            <Section
              eyebrow="GIFTING"
              title="الإهداء"
              hint="أرسلي طلبك كهدية، ونوصله مباشرة لمن تحبين مع رسالتك."
            >
              <Toggle
                checked={isGift}
                onChange={setIsGift}
                label="هذا الطلب هدية لشخص آخر"
                hint="يصل الطلب إلى عنوان المُهدى إليه."
              />

              {isGift && (
                <div className="mt-6 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      id="recipientName"
                      label="اسم المُهدى إليه"
                      required
                    >
                      <input
                        id="recipientName"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="اسم من ستصله الهدية"
                        className={inputClass}
                      />
                    </Field>

                    <Field
                      id="recipientPhone"
                      label="جوال المُهدى إليه"
                      required
                      hint="لتنسيق التوصيل فقط."
                    >
                      <input
                        id="recipientPhone"
                        type="tel"
                        dir="ltr"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder="05XXXXXXXX"
                        className={`${inputClass} text-left`}
                      />
                    </Field>
                  </div>

                  <Toggle
                    checked={hideSender}
                    onChange={setHideSender}
                    label="إخفاء اسمي من الهدية"
                    hint="لن يظهر اسمك في بطاقة الإهداء أو عند التسليم."
                  />

                  <div>
                    <p className="mb-2 text-xs font-semibold text-[#795F66]">
                      رسالة الإهداء
                    </p>

                    <div className="mb-3 flex flex-wrap gap-2">
                      {MESSAGE_TEMPLATES.map((template) => (
                        <button
                          key={template.label}
                          type="button"
                          onClick={() => setGiftMessage(template.text)}
                          className="rounded-full border border-[#E7CDD3] px-3 py-1.5 text-xs text-[#A96F80] transition hover:bg-[#F5DDE3]"
                        >
                          {template.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      id="giftMessage"
                      aria-label="رسالة الإهداء"
                      rows={3}
                      maxLength={250}
                      value={giftMessage}
                      onChange={(e) => setGiftMessage(e.target.value)}
                      placeholder="اكتبي رسالتك أو اختاري مناسبة من الأعلى"
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>
              )}
            </Section>

            {/* التوصيل */}
            <Section
              eyebrow="DELIVERY"
              title={isGift ? "عنوان المُهدى إليه" : "عنوان التوصيل"}
              hint="اختر عنوان التوصيل بدقة لضمان سرعة الوصول."
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="country" label="الدولة" required>
                  <select
                    id="country"
                    required
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className={inputClass}
                  >
                    {countries.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field id="city" label="المدينة" required>
                  {isSaudi ? (
                    <select
                      id="city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">اختاري المدينة</option>

                      {SAUDI_CITIES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}

                      <option value={OTHER_CITY}>{OTHER_CITY}</option>
                    </select>
                  ) : (
                    <input
                      id="city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="اسم المدينة"
                      className={inputClass}
                    />
                  )}
                </Field>

                {isSaudi && city === OTHER_CITY && (
                  <Field
                    id="cityOther"
                    label="اسم المدينة"
                    required
                    className="sm:col-span-2"
                  >
                    <input
                      id="cityOther"
                      required
                      value={cityOther}
                      onChange={(e) => setCityOther(e.target.value)}
                      placeholder="اكتبي اسم المدينة"
                      className={inputClass}
                    />
                  </Field>
                )}

                <Field
                  id="district"
                  label="الحي"
                  required
                  className="sm:col-span-2"
                >
                  <input
                    id="district"
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="اسم الحي"
                    className={inputClass}
                  />
                </Field>

                <Field
                  id="address"
                  label="العنوان بالتفصيل"
                  required
                  className="sm:col-span-2"
                >
                  <textarea
                    id="address"
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الشارع، رقم المبنى، أقرب علامة مميزة..."
                    className={`${inputClass} resize-y`}
                  />
                </Field>

                {isSaudi && (
                  <Field
                    id="shortAddress"
                    label="العنوان الوطني المختصر (اختياري)"
                    hint="4 أحرف و4 أرقام، مثل ABCD1234"
                  >
                    <input
                      id="shortAddress"
                      dir="ltr"
                      maxLength={8}
                      value={shortAddress}
                      onChange={(e) => setShortAddress(e.target.value)}
                      placeholder="ABCD1234"
                      className={`${inputClass} text-left uppercase`}
                    />
                  </Field>
                )}

                <Field
                  id="mapLink"
                  label="رابط الموقع (اختياري)"
                  hint="رابط الخريطة من خرائط قوقل"
                  className={isSaudi ? "" : "sm:col-span-2"}
                >
                  <input
                    id="mapLink"
                    type="url"
                    dir="ltr"
                    value={mapLink}
                    onChange={(e) => setMapLink(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className={`${inputClass} text-left`}
                  />
                </Field>
              </div>

              {/* موعد التوصيل */}
              <div className="mt-7">
                <p className="mb-3 text-xs font-semibold text-[#795F66]">
                  موعد التوصيل
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      value: "asap",
                      title: "أقرب وقت ممكن",
                      desc: "نرتب التوصيل بعد تأكيد التحويل.",
                    },
                    {
                      value: "scheduled",
                      title: "تحديد موعد",
                      desc: "اختاري اليوم والفترة المناسبة.",
                    },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                        deliveryMode === option.value
                          ? "border-[#C58B9C] bg-[#FDF6F8]"
                          : "border-[#EFE3E0] hover:bg-[#FBF9F7]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="deliveryMode"
                        value={option.value}
                        checked={deliveryMode === option.value}
                        onChange={() =>
                          setDeliveryMode(
                            option.value as "asap" | "scheduled"
                          )
                        }
                        className="mt-1 accent-[#B9788C]"
                      />

                      <span>
                        <span className="block text-sm font-bold text-[#795F66]">
                          {option.title}
                        </span>

                        <span className="mt-1 block text-xs text-[#9B8587]">
                          {option.desc}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>

                {deliveryMode === "scheduled" && (
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <Field id="deliveryDate" label="تاريخ التوصيل" required>
                      <input
                        id="deliveryDate"
                        type="date"
                        min={minDate || undefined}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className={inputClass}
                      />
                    </Field>

                    <Field id="deliverySlot" label="الفترة">
                      <select
                        id="deliverySlot"
                        value={deliverySlot}
                        onChange={(e) => setDeliverySlot(e.target.value)}
                        className={inputClass}
                      >
                        {DELIVERY_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                )}
              </div>
            </Section>

            {/* تفاصيل التحويل البنكي */}
            <Section
              eyebrow="PAYMENT DETAILS"
              title="تفاصيل الحساب البنكي للتحويل"
              hint="يرجى تحويل المبلغ الإجمالي إلى الحساب أدناه لتأكيد الطلب."
            >
              <div className="rounded-2xl border border-[#E8D6D9] bg-[#FFF9FA] p-5">
                <div className="mb-4 rounded-xl border border-[#E8D6D9] bg-white p-3 text-xs leading-7 text-[#A66F82]">
                  تنويه: يعتمد الموقع حاليًا على التحويل البنكي كوسيلة دفع
                  مؤقتة، وسيتم توفير وسائل دفع إلكترونية أخرى قريبًا.
                </div>

                <div className="flex items-center justify-between border-b border-[#F7EBEF] pb-3">
                  <span className="text-xs font-bold text-[#795F66]">
                    اسم البنك:
                  </span>

                  <span className="text-sm font-bold text-[#B9788C]">
                    {BANK_DETAILS.bankName}
                  </span>
                </div>

                <div className="mt-3 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8D7C7F]">
                      اسم المستفيد:
                    </span>

                    <span className="font-bold text-[#654D53]">
                      {BANK_DETAILS.accountName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F7EBEF] pt-2">
                    <div>
                      <span className="block text-[#8D7C7F]">
                        رقم الحساب:
                      </span>

                      <span
                        className="font-mono text-xs font-bold text-[#654D53]"
                        dir="ltr"
                      >
                        {BANK_DETAILS.accountNumber}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(
                          BANK_DETAILS.accountNumber,
                          "account"
                        )
                      }
                      className="rounded-lg bg-[#F5DDE3] px-3 py-1.5 text-[11px] font-semibold text-[#A96F80] hover:bg-[#E8C2CC]"
                    >
                      {copiedField === "account"
                        ? "✓ تم النسخ"
                        : "نسخ الرقم"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F7EBEF] pt-2">
                    <div>
                      <span className="block text-[#8D7C7F]">
                        الآيبان (IBAN):
                      </span>

                      <span
                        className="font-mono text-xs font-bold text-[#654D53]"
                        dir="ltr"
                      >
                        {BANK_DETAILS.iban}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(BANK_DETAILS.iban, "iban")
                      }
                      className="rounded-lg bg-[#F5DDE3] px-3 py-1.5 text-[11px] font-semibold text-[#A96F80] hover:bg-[#E8C2CC]"
                    >
                      {copiedField === "iban"
                        ? "✓ تم النسخ"
                        : "نسخ الآيبان"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#F7EBEF] pt-2">
                    <span className="text-[#8D7C7F]">
                      رقم المؤسسة / السجل التجاري:
                    </span>

                    <span
                      className="font-mono font-bold text-[#654D53]"
                      dir="ltr"
                    >
                      {BANK_DETAILS.businessNumber}
                    </span>
                  </div>
                </div>
              </div>
            </Section>

            {/* ملاحظات والموافقة */}
            <div className="space-y-4 rounded-3xl border border-[#EFE3E0] bg-white p-6 shadow-sm">
              <Field id="notes" label="ملاحظات إضافية (اختياري)">
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="أي ملاحظات تخص التوصيل أو الطلب..."
                  className={inputClass}
                />
              </Field>

              <label className="flex cursor-pointer items-start gap-3 text-xs text-[#795F66]">
                <input
                  type="checkbox"
                  required
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#B9788C]"
                />

                <span>
                  أوافق على سياسة الاستبدال والاسترجاع، وأتعهد بتحويل المبلغ
                  وإرسال الإشعار عبر الواتساب لتأكيد التجهيز. *
                </span>
              </label>
            </div>
          </div>

          {/* الملخص الجانبي */}
          <div className="sticky top-6 space-y-5 rounded-3xl border border-[#EFE3E0] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#654D53]">
              ملخص الحساب ({cartCount})
            </h2>

            <div className="max-h-60 divide-y divide-[#F7EBEF] overflow-y-auto text-xs">
              {cart.map((item) => {
                const unitPrice = getCartItemUnitPrice(item);

                return (
                  <div
                    key={item.itemKey}
                    className="flex justify-between py-2.5"
                  >
                    <div>
                      <p className="font-semibold text-[#654D53]">
                        {item.product.name}
                      </p>

                      <p className="text-[11px] text-[#9B8587]">
                        الكمية: {item.quantity}
                      </p>
                    </div>

                    <span className="font-bold text-[#B9788C]">
                      <Price
                        amount={unitPrice * item.quantity}
                        size={13}
                      />
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-[#EDE2DE] pt-4 text-xs">
              <div className="flex justify-between text-[#8D7C7F]">
                <span>قيمة المنتجات:</span>
                <Price amount={cartTotal} size={13} />
              </div>

              <div className="flex justify-between text-[#8D7C7F]">
                <span>الشحن:</span>

                <span>
                  {shipping === null
                    ? "يحدد عبر الواتساب"
                    : `${shipping} ريال`}
                </span>
              </div>

              <div className="flex justify-between border-t border-[#EDE2DE] pt-3 text-sm font-bold text-[#654D53]">
                <span>الإجمالي المستحق:</span>

                <span className="text-[#B9788C]">
                  <Price amount={total} size={16} />
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#B9788C] py-4 text-xs font-bold text-white shadow-lg transition hover:bg-[#A7667C] disabled:opacity-50"
            >
              {isSubmitting
                ? "جارٍ تسجيل طلبك..."
                : "تأكيد الطلب بالتحويل البنكي ←"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
