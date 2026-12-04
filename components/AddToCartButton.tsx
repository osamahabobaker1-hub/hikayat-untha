
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { CatalogProduct } from "@/data/products";
import { Price } from "@/components/SarSymbol";

const COFFEE_BOX_ID = 1003;
const PRAYER_RUG_ID = 1004;
const MIRROR_STAND_ID = 1005;
const COASTER_ID = 1006;

const coffeeColors = ["وردي", "موفي", "عودي", "أخضر", "أزرق"];
const prayerRugColors = ["أزرق", "عودي", "موفي", "وردي", "أحمر", "سماوي","بني"];
const coasterColors = ["أحمر", "أزرق", "وردي", "أخضر", "أبيض", "أسود"];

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
  const [selectedShape, setSelectedShape] = useState("");
  const [giftCardText, setGiftCardText] = useState("");
  const [error, setError] = useState("");

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const isCoffeeBox = product.id === COFFEE_BOX_ID;
  const isPrayerRug = product.id === PRAYER_RUG_ID;
  const isMirrorStand = product.id === MIRROR_STAND_ID;
  const isCoaster = product.id === COASTER_ID;

  const needsColor = isCoffeeBox || isPrayerRug || isCoaster;
  const finalPrice = product.price + (giftBag && isCoffeeBox ? 3 : 0);

  function handleAdd() {
    if (isCoffeeBox && (!selectedColor || !coffeeContainer)) {
      setError("يرجى اختيار لون البوكس وعبوة القهوة أولاً");
      return;
    }

    if ((isPrayerRug || isCoaster) && !selectedColor) {
      setError("يرجى اختيار اللون أولاً");
      return;
    }

    if (isMirrorStand && !selectedShape) {
      setError("يرجى اختيار شكل الهدية أولاً");
      return;
    }

    setError("");

    if (isCoffeeBox) {
      addToCart(product, {
        color: selectedColor,
        coffeeContainer,
        giftBag,
      });
    } else if (isPrayerRug || isCoaster) {
      addToCart(product, {
        color: selectedColor,
      });
    } else if (isMirrorStand) {
      addToCart(product, {
        shape: selectedShape,
        giftCardText: giftCardText.trim(),
      });
    } else {
      addToCart(product);
    }

    setAdded(true);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2200);
  }

  function renderColors(options: string[]) {
    return (
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((color) => (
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
    );
  }

  return (
    <div className="mt-6 flex flex-col gap-5">
      {needsColor && (
        <div className="space-y-5 rounded-2xl border border-[#EFE3E0] bg-white p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-bold text-[#654D53]">
              {isCoffeeBox
                ? "اختاري لون البوكس *"
                : isPrayerRug
                  ? "اختاري لون السجادة *"
                  : "اختاري لون الكوستر *"}
            </h2>

            {renderColors(
              isCoffeeBox
                ? coffeeColors
                : isPrayerRug
                  ? prayerRugColors
                  : coasterColors
            )}
          </div>

          {isCoffeeBox && (
            <>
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
                      {giftBag
                        ? "✓ تمت إضافة كيس الهدية"
                        : "+ إضافة كيس هدية"}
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
            </>
          )}
        </div>
      )}

      {isMirrorStand && (
        <div className="space-y-5 rounded-2xl border border-[#EFE3E0] bg-white p-4 sm:p-5">
          <div>
            <h2 className="text-sm font-bold text-[#654D53]">
              اختاري شكل الهدية *
            </h2>
            <p className="mt-1 text-xs text-[#A18D91]">
              اختاري الشكل المناسب من الصور العشرة.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {product.images.slice(0, 10).map((image, index) => {
                const shape = `الشكل ${index + 1}`;
                const isSelected = selectedShape === shape;

                return (
                  <button
                    key={image}
                    type="button"
                    onClick={() => {
                      setSelectedShape(shape);
                      setError("");
                    }}
                    aria-pressed={isSelected}
                    className={`overflow-hidden rounded-xl border-2 text-center transition ${
                      isSelected
                        ? "border-[#B9788C] bg-[#FDF1F4]"
                        : "border-[#EFE3E0] bg-white hover:border-[#D8B1BB]"
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={image}
                        alt={`استان المرايا - الشكل ${index + 1}`}
                        loading="lazy"
                        className="aspect-square w-full object-cover"
                      />
                      <span className="absolute right-2 top-2 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#795F66] shadow">
                        {index + 1}
                      </span>
                    </div>

                    <span className="block px-2 py-3 text-sm font-bold text-[#795F66]">
                      {isSelected ? "✓ " : ""}
                      {shape}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-dashed border-[#E8D6D9]" />

          <div>
            <label
              htmlFor="gift-card-text"
              className="block text-sm font-bold text-[#654D53]"
            >
              اسم أو عبارة كرت الإهداء
              <span className="mr-1 text-xs font-normal text-[#A18D91]">
                (اختياري)
              </span>
            </label>

            <textarea
              id="gift-card-text"
              value={giftCardText}
              onChange={(event) => setGiftCardText(event.target.value)}
              maxLength={150}
              rows={3}
              placeholder="اكتبي الاسم أو العبارة التي تريدينها على الكرت..."
              className="mt-3 w-full resize-none rounded-xl border border-[#EDE2DE] bg-[#FBF9F7] p-3 text-sm text-[#654D53] outline-none transition placeholder:text-[#B5A5A7] focus:border-[#B9788C]"
            />

            <p className="mt-1 text-left text-xs text-[#A18D91]">
              {giftCardText.length}/150
            </p>
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="text-center text-sm font-semibold text-red-600"
        >
          {error}
        </p>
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
