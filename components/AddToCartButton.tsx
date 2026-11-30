"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import type { CatalogProduct } from "@/data/products";

export default function AddToCartButton({
  product,
}: {
  product: CatalogProduct;
}) {
  const router = useRouter();
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function handleAdd() {
    addToCart(product);
    setAdded(true);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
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
  );
}