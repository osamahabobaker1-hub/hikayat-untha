
"use client";

import RamadanFeatured from "@/components/RamadanFeatured";
import { products } from "@/data/products";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Price } from "@/components/SarSymbol";
import { useCart } from "@/context/CartContext";
import SearchDropdown from "@/components/SearchDropdown";

const categories = [
  { name: "الكل", icon: "✨" },
  { name: "عروض رمضان", icon: "🌙" },
  { name: "توزيعات مواليد", icon: "👶" },
  { name: "هدايا التخرج", icon: "🎓" },
  { name: "توزيعات المناسبات", icon: "🎀" },
  { name: "توزيعات العيد", icon: "🌙" },
  { name: "اليوم الوطني", icon: "🇸🇦" },
];

export default function Home() {
  const router = useRouter();

  const {
    cartCount,
    cartTotal,
    addToCart: addProductToCart,
  } = useCart();

  const [message, setMessage] = useState("");
  const [activeCategory, setActiveCategory] = useState("عروض رمضان");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [activeFlower, setActiveFlower] = useState<number | null>(null);
  const [addedProduct, setAddedProduct] = useState<number | null>(null);

  const normalizedSearch = searchQuery
    .trim()
    .toLocaleLowerCase("ar")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "الكل" ||
      product.category === activeCategory;

    const searchableText = [
      product.name,
      product.category,
      product.description,
    ]
      .join(" ")
      .toLocaleLowerCase("ar")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي");

    const matchesSearch =
      !normalizedSearch || searchableText.includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });

  const flowerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messageTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function addToCart(id: number) {
    const product = products.find((item) => item.id === id);

    if (!product) return;

    addProductToCart(product);

    setActiveFlower(id);
    setAddedProduct(id);
    setMessage("أُضيفت هديتك إلى السلة بنجاح ♡");

    if (flowerTimer.current) clearTimeout(flowerTimer.current);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    if (messageTimer.current) clearTimeout(messageTimer.current);

    flowerTimer.current = setTimeout(() => {
      setActiveFlower(null);
    }, 1200);

    addedTimer.current = setTimeout(() => {
      setAddedProduct(null);
    }, 2200);

    messageTimer.current = setTimeout(() => {
      setMessage("");
    }, 2200);
  }

  function reviewCart() {
    router.push("/cart");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#FBF7F3] text-[#45363A]">
      {/* Announcement */}
      <div className="bg-[#B78A62] px-4 py-2 text-center text-xs text-white sm:text-sm">
        ✨ استعدّي لرمضان مع أجمل الهدايا والتوزيعات ✨
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#EDE2DE] bg-[#FBF7F3]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">
          <a href="#" className="flex flex-col">
            <span className="text-xl font-bold tracking-wide text-[#A96F80] sm:text-2xl">
              حكاية أنثى
            </span>
            <span className="text-[9px] tracking-[3px] text-[#9B8587]">
              حكاية تُهدى بحب
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm text-[#66565A] md:flex">
            <a href="#home" className="transition hover:text-[#C47F96]">
              الرئيسية
            </a>
            <a href="#categories" className="transition hover:text-[#C47F96]">
              الأقسام
            </a>
            <a href="#products" className="transition hover:text-[#C47F96]">
              المنتجات
            </a>
            <a href="#about" className="transition hover:text-[#C47F96]">
              عن المتجر
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSearch((current) => !current)}
              aria-label={showSearch ? "إغلاق البحث" : "فتح البحث"}
              aria-expanded={showSearch}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7CDD3] text-[#A96F80] transition hover:bg-[#F5DDE3]"
            >
              {showSearch ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
              )}
            </button>

            <button
              onClick={reviewCart}
              aria-label="سلة مشترياتي"
              title="سلة مشترياتي"
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E7CDD3] text-[#A96F80] transition hover:bg-[#F5DDE3]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L22 8H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -left-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B9788C] px-1 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Search */}
      {showSearch && (
        <div className="sticky top-[73px] z-30 border-b border-[#EDE2DE] bg-[#FBF7F3]/95 px-5 py-3 backdrop-blur-md">
          <div className="mx-auto max-w-7xl">
            <SearchDropdown
              onSearchChange={(value) => {
                setSearchQuery(value);

                if (value) {
                  document.getElementById("products")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }
              }}
              onClose={() => setShowSearch(false)}
            />
            <p className="mt-2 text-center text-[11px] text-[#9B8587]">
              {filteredProducts.length} منتج
            </p>
          </div>
        </div>
      )}

      {/* Hero */}
      <section
        id="home"
        className="relative px-5 pb-16 pt-10 sm:pt-16 lg:px-10"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
          <div className="order-2 space-y-6 text-center md:order-1 md:text-right">
            <span className="inline-block rounded-full bg-[#F5DDE3] px-5 py-2 text-xs font-medium text-[#A96F80]">
              ✨ مجموعة رمضان 1448 هـ
            </span>

            <h1 className="text-4xl font-bold leading-[1.6] text-[#654D53] sm:text-5xl lg:text-6xl">
              لأن أجمل
              <span className="block text-[#C27F94]">الحكايات تُهدى</span>
              بحب ♡
            </h1>

            <p className="mx-auto max-w-md text-sm leading-8 text-[#8D7C7F] md:mx-0 md:text-base">
              تفاصيل صغيرة، وهدايا تحمل مشاعر كبيرة.
              اكتشفي تشكيلتنا الرمضانية واختاري لمن تحبين
              حكاية لا تُنسى.
            </p>

            <div className="flex flex-wrap justify-center gap-3 md:justify-start">
              <a
                href="#products"
                className="rounded-full bg-[#B9788C] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#B9788C]/20 transition hover:-translate-y-1 hover:bg-[#A7667C]"
              >
                اكتشفي المجموعة
              </a>

              <a
                href="#categories"
                className="rounded-full border border-[#DCC6C8] px-8 py-4 text-sm font-semibold text-[#8E6D75] transition hover:bg-[#F5DDE3]"
              >
                تصفحي الأقسام
              </a>
            </div>

            <div className="flex justify-center gap-7 pt-4 text-xs text-[#9B8587] md:justify-start">
              <span>♡ تفاصيل بحب</span>
              <span>✧ تغليف أنيق</span>
              <span>☾ روح رمضانية</span>
            </div>
          </div>

          <div className="relative order-1 md:order-2">
            <div className="absolute -inset-5 rounded-[45%] bg-[#F5DDE3]/70 blur-3xl" />

            <div className="relative mx-auto max-w-lg">
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200"
                alt="هدايا وتغليف أنيق"
                className="h-[350px] w-full rounded-[45%_45%_20px_20px] object-cover shadow-xl sm:h-[480px]"
              />

              <div className="absolute -bottom-5 -right-3 rounded-2xl border border-[#F0E1DE] bg-white/95 p-4 shadow-lg sm:-right-7">
                <p className="text-xs text-[#A68B8D]">من القلب إليكِ</p>
                <p className="mt-1 text-sm font-bold text-[#A96F80]">
                  حكاية تستحق أن تُهدى ♡
                </p>
              </div>

              <div className="absolute -left-3 top-8 rounded-full bg-[#F5DDE3] px-4 py-3 text-xs text-[#9D6578] shadow-md sm:-left-6">
                Ramadan Collection ☾
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="bg-white px-5 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <span className="text-xs tracking-widest text-[#B78A62]">
              EXPLORE OUR COLLECTION
            </span>

            <h2 className="mt-3 text-2xl font-bold text-[#654D53] sm:text-3xl">
              اكتشفي عالم حكاية أنثى
            </h2>

            <p className="mt-3 text-sm text-[#9B8587]">
              اختاري الحكاية التي تشبه من تحبين
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {categories.map((category) => (
              <button
                key={category.name}
                type="button"
                onClick={() => {
                  setActiveCategory(category.name);
                  document.getElementById("products")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className={`group w-full rounded-2xl border p-6 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  activeCategory === category.name
                    ? "border-[#D9AAB8] bg-[#F5DDE3]"
                    : "border-[#F0E4E2] bg-[#FBF7F3] hover:border-[#E4BFCB]"
                }`}
              >
                <span className="mb-4 block text-4xl transition group-hover:scale-110">
                  {category.icon}
                </span>

                <h3 className="text-sm font-semibold text-[#795F66]">
                  {category.name}
                </h3>

                <span className="mt-3 block text-xs text-[#BC8A98]">
                  اكتشفي المجموعة ←
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <RamadanFeatured />

      {/* Products */}
      <section id="products" className="px-5 py-20 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs tracking-widest text-[#B78A62]">
                HANDPICKED WITH LOVE
              </span>

              <h2 className="mt-3 text-2xl font-bold text-[#654D53] sm:text-3xl">
                اختياراتنا لكِ
              </h2>

              <p className="mt-2 text-sm text-[#9B8587]">
                قطع مختارة لتصنع لحظات أجمل
              </p>
            </div>

            <span className="text-xs text-[#B9788C]">
              مجموعة رمضان ♡
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-[#EFE3E0] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="relative overflow-hidden bg-[#F5EAE8]">
                    <Link
                      href={`/product/${product.id}`}
                      aria-label={`عرض تفاصيل ${product.name}`}
                      className="block"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-48 w-full object-cover transition duration-500 group-hover:scale-105 sm:h-64"
                      />
                    </Link>

                    {product.label && (
                      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-medium text-[#B9788C] shadow-sm">
                        {product.label}
                      </span>
                    )}

                    {activeFlower === product.id && (
                      <div className="flower-bloom" aria-hidden="true">
                        <span className="flower-icon">🌸</span>
                        <span className="petal petal-one">🌷</span>
                        <span className="petal petal-two">✿</span>
                        <span className="petal petal-three">🌸</span>
                        <span className="petal petal-four">✿</span>
                      </div>
                    )}
                  </div>

                  <div className="p-3 sm:p-5">
                    <p className="text-[10px] text-[#B78A62]">
                      {product.category}
                    </p>

                    <h3 className="mt-2 text-sm font-semibold text-[#654D53]">
                      <Link
                        href={`/product/${product.id}`}
                        className="transition hover:text-[#B9788C]"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#B9788C]">
                        <Price amount={product.price} size={14} />
                      </span>

                      {product.oldPrice && (
                        <span className="text-xs text-[#B9AAAB] line-through">
                          <Price amount={product.oldPrice} size={12} />
                        </span>
                      )}
                    </div>

                    <button
                      onClick={() => addToCart(product.id)}
                      className={`mt-4 w-full rounded-xl py-3 text-xs font-semibold transition-all duration-300 ${
                        addedProduct === product.id
                          ? "scale-[0.97] bg-[#B9788C] text-white"
                          : "bg-[#F5DDE3] text-[#9E6879] hover:bg-[#B9788C] hover:text-white"
                      }`}
                    >
                      {addedProduct === product.id
                        ? "✓ أُضيفت إلى سلتك"
                        : "+ أضيفي إلى السلة"}
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="col-span-full py-12 text-center text-sm text-[#9B8587]">
                {searchQuery
                  ? "لم نعثر على منتجات تطابق بحثك، جرّبي كلمة أخرى ♡"
                  : "قريبًا سنضيف عروض رمضان وهداياه الجميلة ♡"}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Ramadan Banner */}
      <section className="px-5 pb-20 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#EEDCE0] px-6 py-14 text-center sm:py-20">
          <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/30 blur-2xl" />
          <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-[#D9AAB8]/30 blur-2xl" />

          <div className="relative">
            <span className="text-4xl">☾</span>

            <h2 className="mt-5 text-2xl font-bold text-[#795A64] sm:text-4xl">
              اجعلي رمضان هذا العام أكثر جمالاً
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-8 text-[#947980]">
              هدايا صغيرة، مشاعر كبيرة، وذكريات تبقى طويلاً.
              اختاري هديتك القادمة من حكاية أنثى.
            </p>

            <a
              href="#products"
              className="mt-7 inline-block rounded-full bg-[#B9788C] px-9 py-4 text-sm font-semibold text-white shadow-lg transition hover:bg-[#A7667C]"
            >
              تسوقي المجموعة الرمضانية
            </a>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="bg-white px-5 py-16 text-center">
        <span className="text-3xl text-[#C58B9C]">♡</span>

        <h2 className="mt-3 text-2xl font-bold text-[#654D53]">
          حكاية أنثى
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-8 text-[#9B8587]">
          لأن الهدية ليست مجرد شيء يُقدم، بل حكاية من الاهتمام
          والمودة نختار تفاصيلها بكل حب.
        </p>
      </section>

      {/* Cart Toast */}
      {message && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#E8D6D9] bg-white px-6 py-3 text-xs font-medium text-[#946778] shadow-xl">
          🌸 {message}
        </div>
      )}

      {/* Floating Cart */}
      {cartCount > 0 && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-4 rounded-2xl border border-[#E8D6D9] bg-white p-3 shadow-xl sm:right-8 sm:p-4">
          <div>
            <p className="text-xs font-bold text-[#795F66]">
              سلتك ({cartCount})
            </p>

            <p className="mt-1 text-xs text-[#B9788C]">
              <Price amount={cartTotal} size={13} />
            </p>
          </div>

          <button
            onClick={reviewCart}
            className="rounded-xl bg-[#B9788C] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#A7667C]"
          >
            مراجعة السلة ←
          </button>
        </div>
      )}
    </main>
  );
}
