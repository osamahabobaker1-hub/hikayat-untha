
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("حدث خطأ، يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen flex items-center justify-center bg-[#faf6f3] px-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm border border-[#eee5df]">
        <h1 className="text-2xl font-bold text-center text-[#6b4c45]">
          تسجيل دخول الإدارة
        </h1>

        <p className="mt-2 mb-8 text-center text-sm text-gray-500">
          متجر حكاية أنثى
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-700">
              البريد الإلكتروني
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#b88d82]"
              placeholder="البريد الإلكتروني"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-700">
              كلمة المرور
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#b88d82]"
              placeholder="كلمة المرور"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#9b7168] py-3 font-semibold text-white transition hover:bg-[#805a52] disabled:opacity-60"
          >
            {loading ? "جارٍ تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </main>
  );
}
