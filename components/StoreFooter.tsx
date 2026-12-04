
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Footer from "./Footer";

function StoreFooterContent() {
  const pathname = usePathname();

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname === "/login"
  ) {
    return null;
  }

  return <Footer />;
}

export default function StoreFooter() {
  return (
    <Suspense fallback={null}>
      <StoreFooterContent />
    </Suspense>
  );
}
