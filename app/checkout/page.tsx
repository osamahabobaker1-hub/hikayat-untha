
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
   إعدادات المتجر — عدّلي القيم هنا فقط
   ===================================================================== */

const WHATSAPP_NUMBER = "966536643637";

const SHIPPING_BY_COUNTRY: Record<string, number | null> = {
  السعودية: 30,
  الإمارات: null,
  الكويت: null,
  قطر: null,
  البحرين: null,
  عُمان: null,
};

const FREE_SHIPPING_THRESHOLD: number | null = null;
const PRICES_INCLUDE_VAT = false;

const COUPONS: Record<string, { type: "percent" | "fixed"; value: number }> = {};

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

/* ===================================================================== */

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

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith(code)) {
    digits = digits.slice(code.length);
  }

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

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function toISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function makeOrderRef() {
  const now = new Date();
  const stamp = `${String(now.getFullYear()).slice(2)}${String(
    now.getMonth() + 1
  ).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `HA-${stamp}-${random}`;
}

/* ---------- مكونات صغيرة ---------- */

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
        <h2 className="mt-2 text-xl font-bold text-[#654D53]">{title}</h2>
        {hint && <p className="mt-2 text-xs text-[#9B8587]">{hint}</p>}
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
      {hint && <p className="mt-2 text-[10px] text-[#A28D8F]">{hint}</p>}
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
        <span className="block text-sm font-bold text-[#795F66]">{label}</span>
        {hint && (
          <span className="mt-1 block text-xs text-[#9B8587]">{hint}</span>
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

/* ---------- الصفحة ---------- */

export default function CheckoutPage() {
  const { cart, cartCount, cartTotal, isLoaded } = useCart();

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

  // الدفع والخصم
  const payment = "تحويل بنكي";
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState("");

  const [notes, setNotes] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState<{
    ref: string;
    url: string;
  } | null>(null);

  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [error]);

  // أقرب تاريخ توصيل (غداً)
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    setMinDate(toISODate(date));
  }, []);

  const isSaudi = country === "السعودية";
  const hasCoupons = Object.keys(COUPONS).length > 0;

  // الحسابات
  const coupon = appliedCoupon ? COUPONS[appliedCoupon] : null;
  const discount = coupon
    ? Math.min(
        cartTotal,
        round2(
          coupon.type === "percent"
            ? (cartTotal * coupon.value) / 100
            : coupon.value
        )
      )
    : 0;

  const afterDiscount = round2(cartTotal - discount);

  const qualifiesFreeShipping =
    FREE_SHIPPING_THRESHOLD !== null &&
    afterDiscount >= FREE_SHIPPING_THRESHOLD;

  const baseShipping = SHIPPING_BY_COUNTRY[country] ?? null;
  const shipping: number | null = qualifiesFreeShipping ? 0 : baseShipping;

  const total = round2(afterDiscount + (shipping ?? 0));
  const shippingPending = shipping === null;

  const freeShippingRemaining =
    FREE_SHIPPING_THRESHOLD !== null && !qualifiesFreeShipping
      ? round2(FREE_SHIPPING_THRESHOLD - afterDiscount)
      : 0;

  function handleCountryChange(value: string) {
    setCountry(value);
    setCity("");
    setCityOther("");
  }

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    if (!COUPONS[code]) {
      setAppliedCoupon(null);
      setCouponError("كود الخصم غير صحيح.");
      return;
    }

    setAppliedCoupon(code);
    setCouponError("");
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  }

  function submitOrder(event: FormEvent<HTMLFormElement>) {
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

      if (!isValidPhone(recipientPhone, country)) {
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

    const ref = makeOrderRef();
    const customerPhone = normalizePhone(phone, country);

    const orderItems = cart
      .map((item, index) => {
        const unitPrice = getCartItemUnitPrice(item);
        const lineTotal = round2(unitPrice * item.quantity);
        const isCoffeeBox = item.product.id === 1003;

        const optionsSection = isCoffeeBox
          ? `
اللون: ${item.options?.color || "غير محدد"}
نوع عبوة القهوة: ${item.options?.coffeeContainer || "غير محدد"}
كيس هدية: ${item.options?.giftBag ? "نعم (+3 ريال)" : "لا"}
سعر البوكس الأساسي: ${item.product.price} ريال${
              item.options?.giftBag ? "\nسعر كيس الهدية: 3 ريالات" : ""
            }`
          : "";

        return `${index + 1}- ${item.product.name}
الكمية: ${item.quantity}${optionsSection}
سعر القطعة: ${unitPrice} ريال
الإجمالي: ${lineTotal} ريال`;
      })
      .join("\n\n");

    const giftSection = isGift
      ? `
------------------------
بيانات الإهداء
------------------------

الطلب هدية: نعم
المُهدى إليه: ${cleanText(recipientName)}
جوال المُهدى إليه: ${normalizePhone(recipientPhone, country)}
إخفاء اسم المُرسِلة: ${hideSender ? "نعم" : "لا"}
رسالة الإهداء:
${cleanText(giftMessage) || "بدون رسالة"}
`
      : "";

    const deliveryTime =
      deliveryMode === "scheduled"
        ? `${deliveryDate} - ${deliverySlot}`
        : "أقرب وقت ممكن";

    const shippingLine = shippingPending
      ? "يحدد عبر واتساب حسب الدولة"
      : shipping === 0
        ? "مجاني"
        : `${shipping} ريال`;

    const orderMessage = `
طلب جديد من متجر حكاية أنثى
رقم الطلب: ${ref}

------------------------
تفاصيل المنتجات
------------------------

${orderItems}

------------------------
ملخص الحساب
------------------------

عدد القطع: ${cartCount}
قيمة المنتجات: ${cartTotal} ريال${
      discount > 0
        ? `
كود الخصم (${appliedCoupon}): -${discount} ريال`
        : ""
    }
الشحن: ${shippingLine}
${shippingPending ? "الإجمالي قبل الشحن" : "الإجمالي"}: ${total} ريال

------------------------
بيانات العميلة
------------------------

الاسم: ${cleanText(name)}
رقم الهاتف: ${customerPhone}
${giftSection}
------------------------
بيانات التوصيل
------------------------

الدولة: ${country}
المدينة: ${cleanText(finalCity)}
الحي: ${cleanText(district)}
العنوان بالتفصيل: ${cleanText(address)}${
      shortAddress.trim()
        ? `
العنوان الوطني المختصر: ${shortAddress.trim().toUpperCase()}`
        : ""
    }${
      mapLink.trim()
        ? `
رابط الموقع: ${mapLink.trim()}`
        : ""
    }
موعد التوصيل: ${deliveryTime}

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

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      orderMessage
    )}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setSubmitted({ ref, url: whatsappUrl });
    window.scrollTo({ top: 0, behavior: "smooth" });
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
            طلبك جاهز للإرسال
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#8D7C7F]">
            فتحنا لك واتساب برسالة جاهزة بتفاصيل طلبك. اضغطي{" "}
            <span className="font-bold text-[#795F66]">إرسال</span> داخل واتساب
            ليصلنا الطلب. لا يكتمل الطلب إلا بعد وصول رسالتك.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF7F3] p-4">
            <p className="text-xs text-[#9B8587]">رقم طلبك</p>
            <p dir="ltr" className="mt-1 text-lg font-bold text-[#B9788C]">
              {submitted.ref}
            </p>
          </div>

          <a
            href={submitted.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 block rounded-xl bg-[#B9788C] py-4 text-sm font-bold text-white shadow-lg shadow-[#B9788C]/20 transition hover:bg-[#A7667C]"
          >
            لم يفتح واتساب؟ افتحيه من هنا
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
                    autoComplete="name"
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
                    autoComplete="tel"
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
                    <p
                      className="mt-2 text-left text-[10px] text-[#A28D8F]"
                      dir="ltr"
                    >
                      {giftMessage.length}/250
                    </p>
                  </div>
                </div>
              )}
            </Section>

            {/* التوصيل */}
            <Section
              eyebrow="DELIVERY"
              title={isGift ? "عنوان المُهدى إليه" : "عنوان التوصيل"}
              hint={
                isSaudi
                  ? `الشحن لجميع مناطق المملكة بـ ${SHIPPING_BY_COUNTRY["السعودية"]} ريالاً. كلما كان العنوان أدق، وصلت الهدية أسرع.`
                  : "تكلفة الشحن إلى دول الخليج تُحدد معكِ عبر واتساب. كلما كان العنوان أدق، وصلت الهدية أسرع."
              }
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
                  label="رابط الموقع على الخريطة (اختياري)"
                  hint="الصقي رابط الموقع من خرائط قوقل."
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
                      desc: "نرتب التوصيل بعد تأكيد الطلب.",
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
                    <Field
                      id="deliveryDate"
                      label="تاريخ التوصيل"
                      required
                    >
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

                {deliveryMode === "scheduled" && (
                  <p className="mt-3 text-[11px] leading-6 text-[#A28D8F]">
                    الموعد يتأكد بعد مراجعتنا للطلب وتوفر المنتجات.
                  </p>
                )}
              </div>
            </Section>

            {/* الدفع */}
            <Section
              eyebrow="PAYMENT METHOD"
              title="طريقة الدفع"
              hint="طريقة الدفع المتاحة حالياً."
            >
              <div className="flex items-center gap-4 rounded-2xl border border-[#C58B9C] bg-[#FDF6F8] p-4">
                <span className="text-2xl">🏦</span>

                <span className="flex-1">
                  <span className="block text-sm font-bold text-[#795F66]">
                    تحويل بنكي
                  </span>
                  <span className="mt-1 block text-xs text-[#9B8587]">
                    ستصلك تفاصيل التحويل عبر واتساب.
                  </span>
                </span>

                <span className="text-[#B9788C]">✓</span>
              </div>

              <div className="mt-5 rounded-xl bg-[#FBF7F3] p-4 text-xs leading-7 text-[#947F83]">
                ♡ لن يتم طلب أي بيانات بنكية هنا. ستتواصل معكِ حكاية أنثى
                لتأكيد تفاصيل الدفع والشحن بعد إرسال الطلب.
              </div>
            </Section>

            {/* ملاحظات */}
            <Section
              eyebrow="NOTES"
              title="ملاحظات إضافية"
              hint="إذا حابة تضيفي كرت رمضاني، اكتبي الاسم والتفاصيل هنا."
            >
              <textarea
                id="notes"
                aria-label="ملاحظات إضافية"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="اكتبي الاسم المطلوب على الكرت وأي تفاصيل إضافية (اختياري)"
                className={`${inputClass} resize-y`}
              />
            </Section>
          </div>

          {/* ملخص الطلب */}
          <aside className="h-fit rounded-3xl border border-[#EFE3E0] bg-white p-5 shadow-sm sm:p-7 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs text-[#B78A62]">YOUR ORDER</span>
                <h2 className="mt-2 text-xl font-bold text-[#654D53]">
                  ملخص طلبك
                </h2>
              </div>

              <Link
                href="/cart"
                className="mt-1 text-xs text-[#A96F80] transition hover:text-[#795F66]"
              >
                تعديل السلة
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              {cart.map((item) => {
                const unitPrice = getCartItemUnitPrice(item);
                const isCoffeeBox = item.product.id === 1003;

                return (
                  <div
                    key={item.itemKey}
                    className="flex items-start gap-3"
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

                      {isCoffeeBox && (
                        <div className="mt-2 space-y-1 text-[10px] text-[#A96F80]">
                          <p>اللون: {item.options?.color || "غير محدد"}</p>
                          <p>
                            العبوة: {item.options?.coffeeContainer || "غير محددة"}
                          </p>
                          <p>
                            كيس الهدية:{" "}
                            {item.options?.giftBag ? "نعم (+3 ريال)" : "لا"}
                          </p>
                        </div>
                      )}
                    </div>

                    <span className="shrink-0 text-xs font-bold text-[#B9788C]">
                      <Price
                        amount={unitPrice * item.quantity}
                        size={12}
                      />
                    </span>
                  </div>
                );
              })}
            </div>

            {hasCoupons && (
              <>
                <div className="my-6 border-t border-dashed border-[#E8D6D9]" />

                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-xl bg-[#F1F7F2] px-4 py-3 text-xs text-[#4F7A5B]">
                    <span>تم تطبيق الكود {appliedCoupon}</span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="underline"
                    >
                      إزالة
                    </button>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="coupon"
                      className="mb-2 block text-xs font-semibold text-[#795F66]"
                    >
                      لديك كود خصم؟
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="coupon"
                        dir="ltr"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="CODE"
                        className={`${inputClass} text-left uppercase`}
                      />
                      <button
                        type="button"
                        onClick={applyCoupon}
                        className="shrink-0 rounded-xl bg-[#F5DDE3] px-5 text-xs font-semibold text-[#9E6879] transition hover:bg-[#B9788C] hover:text-white"
                      >
                        تطبيق
                      </button>
                    </div>
                    {couponError && (
                      <p className="mt-2 text-[11px] text-red-600">
                        {couponError}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}

            <div className="my-6 border-t border-dashed border-[#E8D6D9]" />

            <div className="flex justify-between text-sm text-[#8D7C7F]">
              <span>عدد القطع</span>
              <span>{cartCount}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm text-[#8D7C7F]">
              <span>قيمة المنتجات</span>
              <Price amount={cartTotal} size={13} />
            </div>

            {discount > 0 && (
              <div className="mt-4 flex justify-between text-sm text-[#4F7A5B]">
                <span>الخصم</span>
                <span>
                  - <Price amount={discount} size={13} />
                </span>
              </div>
            )}

            <div className="mt-4 flex justify-between text-sm text-[#8D7C7F]">
              <span>الشحن</span>
              {shipping === null ? (
                <span>يُحدد عبر واتساب</span>
              ) : shipping === 0 ? (
                <span className="text-[#4F7A5B]">مجاني</span>
              ) : (
                <Price amount={shipping} size={13} />
              )}
            </div>

            {FREE_SHIPPING_THRESHOLD !== null && (
              <div className="mt-5 rounded-xl bg-[#FBF7F3] p-3">
                <p className="text-[11px] leading-6 text-[#947F83]">
                  {qualifiesFreeShipping ? (
                    "حصلتِ على شحن مجاني ♡"
                  ) : (
                    <>
                      أضيفي{" "}
                      <Price amount={freeShippingRemaining} size={11} />{" "}
                      للحصول على شحن مجاني
                    </>
                  )}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EFE3E0]">
                  <div
                    className="h-full rounded-full bg-[#B9788C] transition-all"
                    style={{
                      width: `${Math.min(
                        100,
                        (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="my-6 border-t border-dashed border-[#E8D6D9]" />

            <div className="flex items-center justify-between">
              <span className="font-bold text-[#654D53]">
                {shippingPending ? "المجموع قبل الشحن" : "المجموع"}
              </span>
              <span className="text-lg font-bold text-[#B9788C]">
                <Price amount={total} size={17} />
              </span>
            </div>

            <p className="mt-4 text-[10px] leading-6 text-[#A28D8F]">
              {shippingPending
                ? "تكلفة الشحن إلى دول الخليج تُحدد معكِ عبر واتساب قبل اعتماد الطلب، والمبلغ أعلاه لا يشمل الشحن."
                : "سيتم تأكيد الطلب والمبلغ النهائي معكِ عبر واتساب."}
              {PRICES_INCLUDE_VAT &&
                " الأسعار شاملة ضريبة القيمة المضافة (15%)."}
            </p>

            <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-6 text-[#795F66]">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
                className="mt-1 accent-[#B9788C]"
              />
              <span>
                أوافق على الشروط والأحكام وسياسة الاستبدال والاسترجاع.
              </span>
            </label>

            {error && (
              <div
                ref={errorRef}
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
              إرسال الطلب عبر واتساب ♡
            </button>

            <p className="mt-4 text-center text-[10px] leading-6 text-[#A28D8F]">
              سيُفتح واتساب برسالة جاهزة بتفاصيل طلبك، ولا يكتمل الطلب إلا بعد
              إرسالها.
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
