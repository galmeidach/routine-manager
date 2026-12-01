import { cookies } from "next/headers";
import { getSupabaseConfig } from "./config";
import { createServerClient } from "@supabase/ssr";
import { connection } from "next/server";

export async function createSupabaseServerClient() {
  await connection();

  const { url, publishableKey } = getSupabaseConfig();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {}
      },
    },
  });
}
