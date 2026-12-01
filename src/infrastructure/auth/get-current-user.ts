import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";

export interface AuthenticatedUser {
  id: string;
  email: string | null;
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return null;
  }

  const { sub, email } = data.claims;

  return {
    id: sub,
    email: typeof email === "string" ? email : null,
  };
}

/** Para páginas e actions que exigem login. */
export async function requireUser(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
