"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  images: string[];
  name: string;
};

export default function ProductGallery({ images, name }: Props) {
  const [index, setIndex] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const total = images.length;
  const hasMany = total > 1;

  const goTo = (i: number) => setIndex((i + total) % total);

  // صفحة عربية RTL: السحب لليسار = الصورة التالية، لليمين = السابقة
  const onTouchEnd = (endX: number) => {
    if (touchStart === null || !hasMany) return;
    const dx = endX - touchStart;
    if (dx < -40) goTo(index + 1);
    if (dx > 40) goTo(index - 1);
    setTouchStart(null);
  };

  if (total === 0) {
    return (
      <div
        style={{
          aspectRatio: "3 / 4",
          background: "#F5EAE8",
          borderRadius: 16,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#B9788C",
        }}
      >
        لا توجد صورة لهذا المنتج
      </div>
    );
  }

  return (
    <div style={{ direction: "rtl" }}>
      {/* الصورة الرئيسية */}
      <div
        style={{
          position: "relative",
          aspectRatio: "3 / 4",
          background: "#F5EAE8",
          borderRadius: 16,
          overflow: "hidden",
          touchAction: "pan-y",
        }}
        onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
        onTouchEnd={(e) => onTouchEnd(e.changedTouches[0].clientX)}
      >
        <Image
          key={images[index]}
          src={images[index]}
          alt={`${name} - صورة ${index + 1} من ${total}`}
          fill
          priority={index === 0}
          sizes="(min-width: 768px) 50vw, 100vw"
          style={{ objectFit: "cover" }}
        />

        {hasMany && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="الصورة السابقة"
              style={arrowStyle("right")}
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="الصورة التالية"
              style={arrowStyle("left")}
            >
              ‹
            </button>
            <span
              style={{
                position: "absolute",
                bottom: 10,
                left: 10,
                background: "rgba(185,120,140,0.85)",
                color: "#FBF7F3",
                fontSize: 13,
                padding: "2px 10px",
                borderRadius: 999,
                direction: "ltr",
              }}
            >
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>

      {/* الصور المصغرة */}
      {hasMany && (
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 10,
            overflowX: "auto",
            paddingBottom: 4,
          }}
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`عرض الصورة ${i + 1}`}
              aria-current={i === index}
              style={{
                position: "relative",
                flex: "0 0 auto",
                width: 68,
                height: 68,
                borderRadius: 10,
                overflow: "hidden",
                padding: 0,
                cursor: "pointer",
                background: "#F5EAE8",
                border:
                  i === index ? "2px solid #B9788C" : "2px solid #F5EAE8",
                opacity: i === index ? 1 : 0.75,
              }}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="68px"
                style={{ objectFit: "cover" }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function arrowStyle(side: "left" | "right"): React.CSSProperties {
  return {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    [side]: 10,
    width: 38,
    height: 38,
    borderRadius: "50%",
    border: "none",
    background: "rgba(253,249,248,0.9)",
    color: "#B9788C",
    fontSize: 26,
    lineHeight: "36px",
    cursor: "pointer",
  };
}