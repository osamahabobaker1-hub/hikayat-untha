
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { products } from "@/data/products";
import { Price } from "@/components/SarSymbol";
import ProductGallery from "@/components/ProductGallery";
import AddToCartButton from "@/components/AddToCartButton";

type Props = {
  params: Promise<{ id: string }>;
};

const findProduct = (id: string) =>
  products.find((p) => String(p.id) === id);

// توليد صفحات المنتجات مسبقًا
export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = findProduct(id);

  if (!product) return { title: "المنتج غير موجود" };

  return {
    title: `${product.name} | حكاية أنثى`,
    description: product.description || product.name,
  };
}

async function ProductContent({ params }: Props) {
  const { id } = await params;
  const product = findProduct(id);

  if (!product) notFound();

  const hasPrice = product.price > 0;

  return (
    <main className="min-h-screen bg-[#FBF7F3] text-[#45363A]">
      <header className="border-b border-[#EDE2DE] bg-[#FBF7F3]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 lg:px-10">
          <Link href="/" className="flex flex-col">
            <span className="text-xl font-bold tracking-wide text-[#A96F80] sm:text-2xl">
              حكاية أنثى
            </span>
            <span className="text-[9px] tracking-[3px] text-[#9B8587]">
              حكاية تُهدى بحب
            </span>
          </Link>

          <Link
            href="/cart"
            className="rounded-full border border-[#E7CDD3] px-4 py-2 text-xs font-semibold text-[#A96F80] transition hover:bg-[#F5DDE3]"
          >
            ♡ سلة مشترياتي
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 pb-16 pt-6 lg:px-10">
        <Link
          href="/#products"
          className="inline-block text-sm text-[#8E6D75] underline underline-offset-4 transition hover:text-[#B9788C]"
        >
          العودة إلى المنتجات
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          <ProductGallery
            images={product.images}
            name={product.name}
          />

          <section className="self-start">
            <p className="text-xs text-[#B78A62]">
              {product.category}
            </p>

            <h1 className="mt-2 text-2xl font-bold leading-[1.5] text-[#654D53] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 border-b border-[#EFE3E0] pb-5">
              {hasPrice ? (
                <>
                  <span className="text-2xl font-bold text-[#B9788C]">
                    <Price amount={product.price} size={26} />
                  </span>

                  {product.oldPrice ? (
                    <span className="text-base text-[#B9AAAB] line-through">
                      <Price amount={product.oldPrice} size={16} />
                    </span>
                  ) : null}
                </>
              ) : (
                <span className="text-lg font-semibold text-[#B9788C]">
                  السعر حسب الطلب
                </span>
              )}
            </div>

            {product.description ? (
              <div className="mt-5">
                <h2 className="text-base font-bold text-[#654D53]">
                  تفاصيل المنتج
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-8 text-[#6F5E62] sm:text-base">
                  {product.description}
                </p>
              </div>
            ) : null}

            <AddToCartButton product={product} />
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#FBF7F3] p-6 text-center text-[#8E6D75]">
          جارٍ تحميل المنتج...
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
