
const policies = [
  { label: "تتبع طلبك", href: "/track" },
  { label: "سياسة الخصوصية", href: "/policies/privacy" },
  { label: "سياسة الاستبدال والاسترجاع", href: "/policies/returns" },
  { label: "سياسة الشحن والتوصيل", href: "/policies/shipping" },
  { label: "الشروط والأحكام", href: "/policies/terms" },
];

function ContactIcon({
  type,
}: {
  type: "whatsapp" | "gmail" | "phone" | "tiktok" | "instagram";
}) {
  if (type === "whatsapp") {
    return (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="#25D366">
        <path d="M12 2a9.8 9.8 0 0 0-8.4 14.85L2.3 22l5.3-1.4A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.13l-.3-.18-3.15.83.84-3.07-.2-.32A8 8 0 1 1 12 20Zm4.4-5.97c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.42-1.33-1.66-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.5.58.18 1.1.15 1.51.09.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    );
  }

  if (type === "gmail") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M3 6.5 12 13l9-6.5" stroke="#EA4335" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 6.5V19h4V9.5" stroke="#4285F4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 6.5V19h-4V9.5" stroke="#34A853" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 6.5 5 5l7 5 7-5 2 1.5" stroke="#FBBC04" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (type === "phone") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a66f82" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M7 3h3l2 5-2 2a15 15 0 0 0 4 4l2-2 5 2v3c0 1-1 2-2 2C10 19 5 14 4 5c0-1 1-2 3-2Z" />
      </svg>
    );
  }

  if (type === "tiktok") {
    return (
      <svg width="21" height="21" viewBox="0 0 24 24">
        <path fill="#25F4EE" d="M14 3h3c.2 2 1.3 3.6 3 4.4v3.1a8.3 8.3 0 0 1-3-1.1v6.2a6.5 6.5 0 1 1-6.5-6.5h.8v3.2h-.8a3.3 3.3 0 1 0 3.3 3.3V3Z" />
        <path fill="#FE2C55" d="M12.5 4.5h3c.2 2 1.3 3.6 3 4.4v3.1a8.3 8.3 0 0 1-3-1.1v6.2a6.5 6.5 0 0 1-6.5 6.5 6.4 6.4 0 0 1-3.5-1.1 6.5 6.5 0 0 0 10-5.4v-6.2a8.3 8.3 0 0 0 3 1.1V9a6.7 6.7 0 0 1-4.5-4.5h-1.5Z" />
        <path fill="#111" d="M13 3h3c.2 2 1.3 3.6 3 4.4v3.1a8.3 8.3 0 0 1-3-1.1v6.2a6.5 6.5 0 1 1-6.5-6.5h.8v3.2h-.8a3.3 3.3 0 1 0 3.3 3.3V3Z" />
      </svg>
    );
  }

  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="#C13584" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="#E1306C" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="#F77737" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#eadbdc] bg-[#fbf5f2] text-[#684e55]">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <h2 className="mb-4 text-xl font-bold text-[#a66f82]">
              حكاية أنثى
            </h2>
            <p className="max-w-xs text-sm leading-8 text-[#806b70]">
              تفاصيل جميلة، وهدايا تحمل مشاعر أجمل. نسعد بأن تكون حكاية أنثى
              جزءًا من مناسباتكم ولحظاتكم المميزة.
            </p>
          </div>

          <div>
            <h3 className="mb-5 font-bold text-[#a66f82]">
              السياسات والمعلومات
            </h3>
            <ul className="space-y-3 text-sm">
              {policies.map((policy) => (
                <li key={policy.href}>
                  <a
                    href={policy.href}
                    className="transition-colors hover:text-[#bd8296]"
                  >
                    {policy.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-bold text-[#a66f82]">
              تواصلي معنا
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <a
                href="https://wa.me/966536643637"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
                className="flex items-center gap-2 rounded-xl border border-[#eadbdc] bg-white/70 px-3 py-3 text-sm transition hover:border-[#c58b9c] hover:bg-white"
              >
                <ContactIcon type="whatsapp" />
                <span>واتساب</span>
              </a>

              <a
                href="mailto:hekayat.auntha1@gmail.com"
                aria-label="البريد الإلكتروني"
                className="flex items-center gap-2 rounded-xl border border-[#eadbdc] bg-white/70 px-3 py-3 text-sm transition hover:border-[#c58b9c] hover:bg-white"
              >
                <ContactIcon type="gmail" />
                <span>البريد الإلكتروني</span>
              </a>

              <a
                href="tel:+966536643637"
                aria-label="اتصل بنا"
                className="flex items-center gap-2 rounded-xl border border-[#eadbdc] bg-white/70 px-3 py-3 text-sm transition hover:border-[#c58b9c] hover:bg-white"
              >
                <ContactIcon type="phone" />
                <span>اتصل بنا</span>
              </a>

              <a
                href="https://www.tiktok.com/@h.auntha"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تيك توك"
                className="flex items-center gap-2 rounded-xl border border-[#eadbdc] bg-white/70 px-3 py-3 text-sm transition hover:border-[#c58b9c] hover:bg-white"
              >
                <ContactIcon type="tiktok" />
                <span>تيك توك</span>
              </a>

              <a
                href="https://www.instagram.com/h.auntha"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="إنستغرام"
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-[#eadbdc] bg-white/70 px-3 py-3 text-sm transition hover:border-[#c58b9c] hover:bg-white"
              >
                <ContactIcon type="instagram" />
                <span>إنستغرام</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 border-t border-[#eadbdc] pt-7 text-sm">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#b77b90]"
          >
            <path d="M6 3h9l4 4v14H6z" />
            <path d="M14 3v5h5M9 13h7M9 17h7" />
          </svg>
          <span className="font-semibold">السجل التجاري:</span>
          <span className="text-[#a66f82]">4031279174</span>
        </div>

        <div className="mt-6 border-t border-[#eadbdc] pt-5 text-center text-xs text-[#947e83]">
          © 2026 حكاية أنثى. جميع الحقوق محفوظة.
        </div>
      </div>
    </footer>
  );
}
