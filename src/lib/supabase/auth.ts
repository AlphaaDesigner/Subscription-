import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function getSupabaseUser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();
  type CookieWriteOptions = Parameters<typeof cookieStore.set>[2];
  const client = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(values: Array<{ name: string; value: string; options?: CookieWriteOptions }>) {
        try {
          values.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server components cannot always mutate cookies.
        }
      }
    }
  });

  const { data: { user } } = await client.auth.getUser();
  return user;
}