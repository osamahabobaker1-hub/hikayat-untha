
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { CatalogProduct } from "@/data/products";
import { Price } from "@/components/SarSymbol";

const COFFEE_BOX_ID = 1003;

const colors = ["وردي", "موفي", "عودي", "أخضر", "أزرق"];

export default function AddToCartButton({
  product,
}: {
  product: CatalogProduct;
}) {
  const router = useRouter();
  const { addToCart } = useCart();

  const [added, setAdded] = useState(false);
  const [selectedColor, setSelectedColor] = useState("");
  const [coffeeContainer, setCoffeeContainer] = useState("");
  const [giftBag, setGiftBag] = useState(false);
  const [error, setError] = useState("");

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const isCoffeeBox = product.id === COFFEE_BOX_ID;
  const finalPrice = product.price + (giftBag && isCoffeeBox ? 3 : 0);

  function handleAdd() {
    if (isCoffeeBox && (!selectedColor || !coffeeContainer)) {
      setError("يرجى اختيار لون البوكس وعبوة القهوة أولاً");
      return;
    }

    setError("");

    if (isCoffeeBox) {
      addToCart(product, {
        color: selectedColor,
        coffeeContainer,
        giftBag,
      });
    } else {
      addToCart(product);
    }

    setAdded(true);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="mt-6 flex flex-col gap-5">
      {isCoffeeBox && (
        <div className="space-y-5 rounded-2xl border border-[#EFE3E0] bg-white p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-bold text-[#654D53]">
              اختاري لون البوكس *
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    setSelectedColor(color);
                    setError("");
                  }}
                  aria-pressed={selectedColor === color}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                    selectedColor === color
                      ? "border-[#B9788C] bg-[#FDF1F4] text-[#A96F80]"
                      : "border-[#EDE2DE] text-[#795F66] hover:bg-[#FBF7F3]"
                  }`}
                >
                  {selectedColor === color ? "✓ " : ""}
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-dashed border-[#E8D6D9]" />

          <div>
            <h2 className="text-sm font-bold text-[#654D53]">
              اختاري عبوة القهوة *
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {["علبة زجاجية", "ظرف أبيض"].map((container) => (
                <button
                  key={container}
                  type="button"
                  onClick={() => {
                    setCoffeeContainer(container);
                    setError("");
                  }}
                  aria-pressed={coffeeContainer === container}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                    coffeeContainer === container
                      ? "border-[#B9788C] bg-[#FDF1F4] text-[#A96F80]"
                      : "border-[#EDE2DE] text-[#795F66] hover:bg-[#FBF7F3]"
                  }`}
                >
                  {coffeeContainer === container ? "✓ " : ""}
                  {container}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-dashed border-[#E8D6D9]" />

          <div>
            <button
              type="button"
              role="checkbox"
              aria-checked={giftBag}
              onClick={() => setGiftBag((value) => !value)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-right transition ${
                giftBag
                  ? "border-[#B9788C] bg-[#FDF1F4]"
                  : "border-[#EDE2DE] bg-[#FBF9F7] hover:bg-[#FDF6F8]"
              }`}
            >
              <span>
                <span className="block text-sm font-bold text-[#795F66]">
                  {giftBag ? "✓ تمت إضافة كيس الهدية" : "+ إضافة كيس هدية"}
                </span>
                <span className="mt-1 block text-xs text-[#A96F80]">
                  إضافة اختيارية بسعر 3 ريالات
                </span>
              </span>

              <span className="shrink-0 text-sm font-bold text-[#B9788C]">
                +3 <Price amount={3} size={12} />
              </span>
            </button>
          </div>

          <div className="rounded-xl bg-[#FBF7F3] p-4">
            <div className="flex justify-between text-sm text-[#8D7C7F]">
              <span>سعر البوكس</span>
              <Price amount={product.price} size={13} />
            </div>

            {giftBag && (
              <div className="mt-2 flex justify-between text-sm text-[#8D7C7F]">
                <span>كيس الهدية</span>
                <Price amount={3} size={13} />
              </div>
            )}

            <div className="mt-3 flex justify-between border-t border-[#E8D6D9] pt-3 font-bold text-[#654D53]">
              <span>السعر النهائي</span>
              <span className="text-[#B9788C]">
                <Price amount={finalPrice} size={17} />
              </span>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-center text-sm font-semibold text-red-600">
              {error}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleAdd}
          className={`flex-1 rounded-xl py-4 text-sm font-semibold transition-all duration-300 ${
            added
              ? "scale-[0.98] bg-[#B9788C] text-white"
              : "bg-[#F5DDE3] text-[#9E6879] hover:bg-[#B9788C] hover:text-white"
          }`}
        >
          {added ? "✓ أُضيفت إلى سلتك" : "+ أضيفي إلى السلة"}
        </button>

        {added && (
          <button
            type="button"
            onClick={() => router.push("/cart")}
            className="rounded-xl border border-[#E7CDD3] px-6 py-4 text-sm font-semibold text-[#A96F80] transition hover:bg-[#F5DDE3]"
          >
            مراجعة السلة
          </button>
        )}
      </div>
    </div>
  );
}
