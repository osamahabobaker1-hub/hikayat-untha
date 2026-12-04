
import { createClient } from "@/lib/supabase/server";

export async function isAdmin(): Promise<boolean> {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return false;
    }

    const adminUserId = process.env.ADMIN_USER_ID;

    if (!adminUserId) {
      return false;
    }

    return user.id === adminUserId;
  } catch {
    return false;
  }
}
