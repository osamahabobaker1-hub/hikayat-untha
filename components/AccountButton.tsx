
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOutAction } from "@/app/login/actions";

type UserSession = {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
};

export default function AccountButton() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/auth/session")
      .then((response) => {
        if (!response.ok) throw new Error("Session request failed");
        return response.json();
      })
      .then((data: UserSession) => {
        if (active) setSession(data);
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <span
        className="inline-block h-6 w-6 animate-pulse rounded-full bg-[#F5DDE3]"
        aria-label="جاري التحميل"
      />
    );
  }

  if (!session?.user) {
    return (
      <Link
        href="/login"
        aria-label="تسجيل الدخول"
        title="تسجيل الدخول"
        className="flex items-center justify-center text-[#45363A] transition hover:text-[#A96F80]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
        </svg>
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label="قائمة الحساب"
        aria-expanded={menuOpen}
        className="flex items-center justify-center text-[#45363A] transition hover:text-[#A96F80]"
      >
        {session.user.image ? (
          <img
            src={session.user.image}
            alt=""
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
          </svg>
        )}
      </button>

      {menuOpen && (
        <div className="absolute left-0 top-full z-50 mt-3 w-64 rounded-2xl border border-[#F0E4E5] bg-white p-4 shadow-lg">
          <p className="mb-3 truncate text-sm text-[#654D53]">
            {session.user.name || session.user.email}
          </p>

          <form action={signOutAction}>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#FBF7F3] px-4 py-3 text-sm text-[#A96F80] transition hover:bg-[#F5DDE3]"
            >
              تسجيل الخروج
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
