
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { products } from "@/data/products";
import { Price } from "@/components/SarSymbol";

type SearchDropdownProps = {
  onClose?: () => void;
  onSearchChange?: (value: string) => void;
};

export default function SearchDropdown({
  onClose,
  onSearchChange,
}: SearchDropdownProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const normalize = (value: string) =>
    value
      .toLocaleLowerCase("ar")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .trim();

  const normalizedQuery = normalize(query);

  const results = normalizedQuery
    ? products
        .filter((product) => {
          const searchableText = normalize(
            `${product.name} ${product.category} ${product.description}`
          );

          return searchableText.includes(normalizedQuery);
        })
        .slice(0, 6)
    : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        onClose?.();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  function updateQuery(value: string) {
    setQuery(value);
    setOpen(true);
    onSearchChange?.(value);
  }

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="flex items-center gap-3 rounded-full border border-[#E9DDE0] bg-white px-4 py-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 text-[#A96F80]"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>

        <input
          autoFocus
          type="search"
          value={query}
          onChange={(event) => updateQuery(event.target.value)}
          onFocus={() => setOpen(true)}
          placeholder="ابحثي عن هديتك المفضلة..."
          aria-label="البحث عن المنتجات"
          className="min-w-0 flex-1 bg-transparent text-sm text-[#45363A] outline-none placeholder:text-[#B6A5A9]"
        />

        {query && (
          <button
            type="button"
            onClick={() => updateQuery("")}
            aria-label="مسح البحث"
            className="text-[#A96F80]"
          >
            ×
          </button>
        )}
      </div>

      {open && normalizedQuery && (
        <div className="absolute right-0 top-full z-50 mt-3 max-h-[420px] w-full overflow-y-auto rounded-2xl border border-[#F0E4E5] bg-white p-3 shadow-xl">
          {results.length > 0 ? (
            <div className="space-y-2">
              {results.map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.id}`}
                  onClick={() => {
                    setOpen(false);
                    onClose?.();
                  }}
                  className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#FBF7F3]"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#FBF7F3]">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#45363A]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-[#A96F80]">
                      {product.category}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-semibold text-[#654D53]">
                    <Price amount={product.price} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-[#8B777C]">
              لم نعثر على منتجات مطابقة لبحثك.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
