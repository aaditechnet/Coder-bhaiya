import { createMiddleware } from "@tanstack/react-start";
import { getSupabaseClient } from "./client";

// Must be registered as a global `functionMiddleware` in `src/start.ts`; otherwise
// the browser never attaches the bearer token to serverFn RPCs.
export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    const client = getSupabaseClient();
    if (!client) {
      return next({ headers: {} });
    }
    const { data } = await client.auth.getSession();
    const token = data.session?.access_token;
    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },
);
