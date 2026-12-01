"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { products } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { Price } from "@/components/SarSymbol";

// رقم منتج الدوائر ومنتج المربعات في data/products.ts
const CIRCLE_ID = 1002;
const SQUARE_ID = 1001;

// مدة بقاء كل صورة قبل التحول إلى الأخرى (بالملي ثانية)
const ROTATE_MS = 4500;

export default function RamadanFeatured() {
  const { addToCart } = useCart();

  const circle = products.find((item) => item.id === CIRCLE_ID);
  const square = products.find((item) => item.id === SQUARE_ID);

  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [added, setAdded] = useState(false);

  // التحول التلقائي من الدوائر إلى المربعات (يتوقف عند اختيار العميلة أو عند تفضيل تقليل الحركة)
  useEffect(() => {
    if (!autoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      setIndex((current) => (current === 0 ? 1 : 0));
    }, ROTATE_MS);

    return () => clearInterval(timer);
  }, [autoplay]);

  useEffect(() => {
    if (!added) return;

    const timer = setTimeout(() => setAdded(false), 2200);
    return () => clearTimeout(timer);
  }, [added]);

  if (!circle || !square) return null;

  const slides = [
    { key: "circle", tab: "دوائر", label: "ألواح دائرية", product: circle },
    { key: "square", tab: "مربعات", label: "ألواح مربعة", product: square },
  ];

  const current = slides[index].product;

  return (
    <section id="ramadan-featured" className="px-5 pt-16 lg:px-10">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#EEDCE0] px-6 py-10 sm:px-10 sm:py-14">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/30 blur-2xl" />
        <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#D9AAB8]/30 blur-2xl" />

        <div className="relative grid items-center gap-10 md:grid-cols-2">
          {/* النص */}
          <div className="order-2 text-center md:order-1 md:text-right">
            <span className="inline-block rounded-full bg-white/70 px-5 py-2 text-xs font-medium text-[#A96F80]">
              ☾ عرض رمضان
            </span>

            <h2 className="mt-5 text-2xl font-bold leading-[1.7] text-[#795A64] sm:text-4xl">
              ألواح رخامية
              <span className="block text-[#C27F94]">هدايا شهر الخير</span>
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-8 text-[#947980] md:mx-0">
              إطارات مكتبية أو ألواح جدارية بآيات روحانية وألوان جميلة.
              مقاس اللوح 10.5 سم، وتصلك داخل بوكس هدية.
            </p>

            <div
              role="tablist"
              aria-label="شكل اللوح"
              className="mt-6 inline-flex rounded-full bg-white/70 p-1"
            >
              {slides.map((slide, i) => (
                <button
                  key={slide.key}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  onClick={() => {
                    setIndex(i);
                    setAutoplay(false);
                  }}
                  className={`rounded-full px-6 py-2 text-xs font-semibold transition ${
                    i === index
                      ? "bg-[#B9788C] text-white shadow"
                      : "text-[#8E6D75] hover:text-[#B9788C]"
                  }`}
                >
                  {slide.tab}
                </button>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-center gap-3 md:justify-start">
              <span className="text-2xl font-bold text-[#B9788C]">
                <Price amount={current.price} size={24} />
              </span>
              <span className="text-xs text-[#947980]">شامل البوكس والكيس</span>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              <button
                type="button"
                onClick={() => {
                  addToCart(current);
                  setAdded(true);
                }}
                className="rounded-full bg-[#B9788C] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#B9788C]/20 transition hover:-translate-y-1 hover:bg-[#A7667C]"
              >
                {added ? "✓ أُضيفت إلى سلتك" : "+ أضيفي إلى السلة"}
              </button>

              <Link
                href={`/product/${current.id}`}
                className="rounded-full border border-[#DCC6C8] px-8 py-4 text-sm font-semibold text-[#8E6D75] transition hover:bg-white/60"
              >
                شاهدي كل التصاميم
              </Link>
            </div>
          </div>

          {/* الصورة الكبيرة */}
          <div className="relative order-1 mx-auto w-full max-w-sm md:order-2 md:max-w-md">
            <div
              className="absolute -inset-4 rounded-[45%] bg-white/40 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative aspect-[3/4] overflow-hidden rounded-[28px] bg-[#F5EAE8] shadow-xl">
              {slides.map((slide, i) => (
                <Link
                  key={slide.key}
                  href={`/product/${slide.product.id}`}
                  aria-label={`عرض تفاصيل ${slide.product.name}`}
                  aria-hidden={i !== index}
                  tabIndex={i === index ? 0 : -1}
                  className={`absolute inset-0 block transition-opacity duration-700 ${
                    i === index ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <img
                    src={slide.product.image}
                    alt={slide.product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>
              ))}

              <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-medium text-[#B9788C] shadow-sm">
                {slides[index].label}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}