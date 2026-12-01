
"use server";

import { signIn, signOut } from "@/auth";
import { redirect } from "next/navigation";

export async function signInWithProvider(
  provider: "google" | "facebook" | "apple",
  callbackUrl?: string
) {
  const safeCallbackUrl =
    callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/";

  await signIn(provider, {
    redirectTo: safeCallbackUrl,
  });
}

export async function signOutAction() {
  await signOut({
    redirectTo: "/",
  });
}
