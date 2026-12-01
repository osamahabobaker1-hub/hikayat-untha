
"use client";
import RamadanFeatured from "@/components/RamadanFeatured";
import { products } from "@/data/products";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Price } from "@/components/SarSymbol";
import { useCart } from "@/context/CartContext";
import AccountButton from "@/components/AccountButton";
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
  const [activeCategory, setActiveCategory] = useState("الكل");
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

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7CDD3] text-[#A96F80] transition hover:bg-[#F5DDE3]">
              <AccountButton />
            </div>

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

      {/* Footer */}
      <footer id="footer" className="bg-[#94736D] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 text-center md:grid-cols-3 md:text-right lg:px-10">
          <div>
            <h3 className="text-lg font-bold">تواصلي معنا</h3>
            <p className="mt-3 text-xs leading-7 text-white/80">
              يسعدنا استقبال استفساراتك ومساعدتك في اختيار هديتك.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
              <a
                href="https://wa.me/966536643637"
                target="_blank"
                rel="noreferrer"
                aria-label="واتساب"
                title="واتساب"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/75 text-white transition duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#94736D]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M20.52 3.48A11.82 11.82 0 0 0 12.1 0C5.55 0 .22 5.33.22 11.88c0 2.1.55 4.15 1.6 5.96L.12 24l6.32-1.66a11.9 11.9 0 0 0 5.66 1.44h.01c6.55 0 11.88-5.33 11.88-11.88 0-3.17-1.23-6.15-3.47-8.42ZM12.1 21.75a9.88 9.88 0 0 1-5.03-1.38l-.36-.21-3.75.98 1-3.65-.24-.38a9.83 9.83 0 1 1 8.38 4.64Zm5.4-7.37c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/h.auntha"
                target="_blank"
                rel="noreferrer"
                aria-label="إنستغرام"
                title="إنستغرام"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/75 text-white transition duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#94736D]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@h.auntha"
                target="_blank"
                rel="noreferrer"
                aria-label="تيك توك"
                title="تيك توك"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/75 text-white transition duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#94736D]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.1V2h-3.5v13.67a2.9 2.9 0 0 1-2.9 2.9 2.9 2.9 0 1 1 2.9-2.9c0-.2-.02-.4-.06-.59V11.5a6.4 6.4 0 1 0 3.56 5.73V10.3a8.3 8.3 0 0 0 4.85 1.56V8.37a4.8 4.8 0 0 1-1.08-.12Z" />
                </svg>
              </a>
              <a
                href="mailto:hekayat.auntha1@gmail.com"
                aria-label="البريد الإلكتروني"
                title="البريد الإلكتروني"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/75 text-white transition duration-300 hover:-translate-y-1 hover:bg-white hover:text-[#94736D]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
                  <path d="m3.5 6 8.5 7 8.5-7" />
                </svg>
              </a>
            </div>
            <p className="mt-3 text-[11px] text-white/70">
              واتساب · إنستغرام · تيك توك · البريد الإلكتروني
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold">تسوّقي بسهولة</h3>
            <div className="mt-4 flex flex-col items-center gap-3 text-xs text-white/85">
              <a href="#categories" className="transition hover:text-white hover:underline">
                الأقسام
              </a>
              <a href="#products" className="transition hover:text-white hover:underline">
                جميع المنتجات
              </a>
              <a href="#about" className="transition hover:text-white hover:underline">
                عن المتجر
              </a>
              
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold">حكاية أنثى</h3>
            <p className="mt-3 text-xs leading-7 text-white/85">
              متجر هدايا وتوزيعات، نختار لكِ تفاصيل جميلة للمناسبات
              واللحظات التي تستحق أن تبقى في الذاكرة.
            </p>
          </div>
        </div>

        {/* Payment and legal information */}
        <div className="bg-white px-5 py-6 text-center text-[#45363A]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-3">

          </div>

          <div className="mx-auto mt-6 max-w-7xl border-t border-[#D9D0CE] pt-5">
            <p className="text-xs text-[#66565A]">
              جميع الحقوق محفوظة © حكاية أنثى
            </p>
            <p className="mt-2 text-[10px] text-[#8B7775]">
              تابعينا على منصات التواصل أو راسلينا عبر البريد الإلكتروني
            </p>
          </div>
        </div>
      </footer>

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
