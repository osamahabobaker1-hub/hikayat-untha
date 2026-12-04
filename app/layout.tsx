
import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import StoreFooter from "@/components/StoreFooter";

export const metadata: Metadata = {
  title: "حكاية أنثى | هدايا وتوزيعات رمضان",
  description:
    "اكتشفي أجمل الهدايا والتوزيعات الرمضانية من حكاية أنثى.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <CartProvider>
          {children}
          <StoreFooter />
        </CartProvider>
      </body>
    </html>
  );
}