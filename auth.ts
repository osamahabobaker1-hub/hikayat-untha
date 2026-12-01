
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import Apple from "next-auth/providers/apple";

type VerifiedClaim = boolean | string | undefined;

function isTrue(value: VerifiedClaim) {
  return value === true || value === "true";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google, Facebook, Apple],

  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 30,
  },

  pages: {
    signIn: "/login",
    error: "/login",
  },

  callbacks: {
    async signIn({ account, profile }) {
      if (!account || !profile) return false;

      const email =
        typeof profile.email === "string" ? profile.email : "";

      if (!email) return false;

      const emailVerified = (
        profile as { email_verified?: VerifiedClaim }
      ).email_verified;

      switch (account.provider) {
        case "google":
        case "apple":
          return isTrue(emailVerified);

        case "facebook":
          return false;

        default:
          return false;
      }
    },
  },
});
