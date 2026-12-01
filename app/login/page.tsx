
import { Suspense } from "react";
import { auth } from "@/auth";
import {
  signInWithProvider,
  signOutAction,
} from "./actions";

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string | string[];
  }>;
};

function LoginLoading() {
  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#FBF7F3] p-6"
    >
      <p className="text-sm text-[#A96F80]">جارٍ تحميل حسابك...</p>
    </main>
  );
}

async function LoginContent({
  searchParams,
}: LoginPageProps) {
  const [session, params] = await Promise.all([
    auth(),
    searchParams,
  ]);

  const callbackUrl =
    typeof params.callbackUrl === "string"
      ? params.callbackUrl
      : "/";

  if (session?.user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FBF7F3] p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#45363A]">
            أهلًا بكِ في حكاية أنثى
          </h1>

          <p className="mt-4 text-[#654D53]">
            {session.user.name || session.user.email}
          </p>

          <form action={signOutAction} className="mt-8">
            <button
              type="submit"
              className="w-full rounded-full bg-[#A96F80] px-6 py-3 text-white transition hover:bg-[#90596A]"
            >
              تسجيل الخروج
            </button>
          </form>

          <a
            href="/"
            className="mt-5 inline-block text-sm text-[#654D53] underline"
          >
            العودة إلى المتجر
          </a>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#FBF7F3] p-6"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <a
            href="/"
            className="text-3xl font-bold tracking-wide text-[#A96F80]"
          >
            حكاية أنثى
          </a>

          <h1 className="mt-6 text-2xl font-bold text-[#45363A]">
            تسجيل الدخول
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#654D53]">
            يسعدنا وجودك معنا. سجّلي الدخول لمتابعة طلباتك وتجربة تسوق مميزة.
          </p>
        </div>

        <div className="space-y-4">
          <form
            action={async () => {
              "use server";
              await signInWithProvider("google", callbackUrl);
            }}
          >
            <button
              type="submit"
              className="w-full rounded-full border border-[#E9DDE0] bg-white px-5 py-3 font-medium text-[#45363A] transition hover:bg-[#FBF7F3]"
            >
              المتابعة باستخدام Google
            </button>
          </form>

          <form
            action={async () => {
              "use server";
              await signInWithProvider("apple", callbackUrl);
            }}
          >
            <button
              type="submit"
              className="w-full rounded-full bg-[#45363A] px-5 py-3 font-medium text-white transition hover:bg-[#654D53]"
            >
              المتابعة باستخدام Apple
            </button>
          </form>

          <button
            type="button"
            disabled
            className="w-full cursor-not-allowed rounded-full border border-[#E9DDE0] bg-[#F5DDE3]/40 px-5 py-3 font-medium text-[#654D53] opacity-60"
          >
            Facebook — غير متاح مؤقتًا
          </button>
        </div>

        <p className="mt-8 text-center text-xs leading-6 text-[#8B777C]">
          بالمتابعة، فإنك توافقين على شروط الاستخدام وسياسة الخصوصية.
        </p>

        <a
          href="/"
          className="mt-6 block text-center text-sm text-[#A96F80] hover:underline"
        >
          العودة إلى المتجر
        </a>
      </div>
    </main>
  );
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense fallback={<LoginLoading />}>
      <LoginContent searchParams={props.searchParams} />
    </Suspense>
  );
}
