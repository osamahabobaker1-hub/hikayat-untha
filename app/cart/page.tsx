
"use client";

import Link from "next/link";
import {
  useCart,
  getCartItemUnitPrice,
} from "@/context/CartContext";
import { Price } from "@/components/SarSymbol";

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartTotal,
    isLoaded,
    updateQuantity,
    removeFromCart,
  } = useCart();

  if (!isLoaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF7F3] text-[#A96F80]">
        جارٍ تجهيز سلتك... ♡
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF7F3] px-5 py-10 text-[#45363A]">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="text-sm text-[#A96F80] transition hover:text-[#795F66]"
        >
          ← العودة إلى المتجر
        </Link>

        <div className="mb-8 mt-8 text-center">
          <span className="text-3xl text-[#C58B9C]">♡</span>
          <h1 className="mt-3 text-3xl font-bold text-[#654D53]">
            سلة مشترياتك
          </h1>
          <p className="mt-3 text-sm text-[#9B8587]">
            راجعي اختياراتك وخذي وقتك، حكايتك تبدأ من هنا
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-[#EFE3E0] bg-white px-6 py-16 text-center shadow-sm">
            <span className="text-5xl">🛍️</span>
            <h2 className="mt-5 text-xl font-bold text-[#795F66]">
              سلتك تنتظر هديتك الأولى
            </h2>
            <p className="mt-3 text-sm text-[#9B8587]">
              لم تضيفي أي منتجات حتى الآن.
            </p>
            <Link
              href="/#products"
              className="mt-7 inline-block rounded-full bg-[#B9788C] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#A7667C]"
            >
              اكتشفي الهدايا
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-[1fr_320px]">
            <section className="space-y-4">
              {cart.map((item) => {
                const unitPrice = getCartItemUnitPrice(item);
                const options = item.options;

                const hasOptions =
                  !!options?.color ||
                  !!options?.coffeeContainer ||
                  !!options?.giftBag ||
                  !!options?.shape ||
                  !!options?.giftCardText;

                return (
                  <article
                    key={item.itemKey}
                    className="flex gap-4 rounded-2xl border border-[#EFE3E0] bg-white p-3 shadow-sm sm:p-5"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-28 w-24 rounded-xl object-cover sm:h-32 sm:w-32"
                    />

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[10px] text-[#B78A62]">
                          {item.product.category}
                        </p>

                        <h2 className="mt-1 text-sm font-bold text-[#654D53]">
                          {item.product.name}
                        </h2>

                        {hasOptions && (
                          <div className="mt-2 space-y-1 text-xs leading-6 text-[#8D7C7F]">
                            {options?.color && (
                              <p>اللون: {options.color}</p>
                            )}

                            {options?.coffeeContainer && (
                              <p>
                                عبوة القهوة: {options.coffeeContainer}
                              </p>
                            )}

                            {options?.giftBag && (
                              <p>كيس هدية: نعم (+3 ريالات)</p>
                            )}

                            {options?.shape && (
                              <p className="font-semibold text-[#A96F80]">
                                الشكل المختار: {options.shape}
                              </p>
                            )}

                            {options?.giftCardText && (
                              <p className="break-words">
                                عبارة كرت الإهداء: {options.giftCardText}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="mt-2 text-sm font-bold text-[#B9788C]">
                          <Price amount={unitPrice} size={13} />
                          <span className="mr-1 text-[10px] font-normal text-[#9B8587]">
                            للقطعة
                          </span>
                        </div>

                        {options?.giftBag && (
                          <p className="mt-1 text-[10px] text-[#A96F80]">
                            السعر يشمل 3 ريالات لكيس الهدية
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 rounded-xl bg-[#FBF7F3] px-2 py-1">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.itemKey,
                                item.quantity - 1
                              )
                            }
                            className="h-7 w-7 rounded-lg text-lg text-[#A96F80] hover:bg-[#F5DDE3]"
                            aria-label="تقليل الكمية"
                          >
                            −
                          </button>

                          <span className="min-w-4 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(
                                item.itemKey,
                                item.quantity + 1
                              )
                            }
                            className="h-7 w-7 rounded-lg text-lg text-[#A96F80] hover:bg-[#F5DDE3]"
                            aria-label="زيادة الكمية"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.itemKey)}
                          className="text-xs text-[#B18C91] transition hover:text-red-500"
                        >
                          حذف المنتج
                        </button>
                      </div>

                      <div className="mt-3 flex justify-between border-t border-dashed border-[#E8D6D9] pt-2 text-xs">
                        <span className="text-[#8D7C7F]">
                          إجمالي المنتج
                        </span>
                        <span className="font-bold text-[#654D53]">
                          <Price
                            amount={unitPrice * item.quantity}
                            size={13}
                          />
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            <aside className="h-fit rounded-2xl border border-[#EFE3E0] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#654D53]">
                ملخص الطلب
              </h2>

              <div className="mt-5 flex justify-between text-sm text-[#8D7C7F]">
                <span>عدد القطع</span>
                <span>{cartCount}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm text-[#8D7C7F]">
                <span>قيمة المنتجات</span>
                <Price amount={cartTotal} size={13} />
              </div>

              <div className="my-5 border-t border-dashed border-[#E8D6D9]" />

              <div className="flex items-center justify-between">
                <span className="font-bold text-[#654D53]">
                  المجموع
                </span>
                <span className="text-lg font-bold text-[#B9788C]">
                  <Price amount={cartTotal} size={17} />
                </span>
              </div>

              <p className="mt-4 text-xs leading-7 text-[#9B8587]">
                تكلفة الشحن تُحدد حسب الدولة والمدينة، وسيتم تأكيدها
                معك عبر واتساب قبل اعتماد الطلب.
              </p>

              <Link
                href="/checkout"
                className="mt-6 block rounded-xl bg-[#B9788C] py-3 text-center text-sm font-semibold text-white transition hover:bg-[#A7667C]"
              >
                متابعة وإتمام الطلب ←
              </Link>

              <Link
                href="/#products"
                className="mt-3 block rounded-xl border border-[#DCC6C8] py-3 text-center text-sm font-semibold text-[#A96F80] transition hover:bg-[#F5DDE3]"
              >
                مواصلة التسوق
              </Link>

              <p className="mt-4 text-center text-[10px] text-[#B29B9E]">
                حكاية أنثى · حكاية تُهدى بحب ♡
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
