import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { getSupabaseClient, isSupabaseConfigured } from "@/integrations/supabase/client";
import { StudentContext } from "./student-state";

export function StudentProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [isRecovery, setIsRecovery] = useState(false);
  const query = useQueryClient();
  const router = useRouter();

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setUser(null);
      setLoading(false);
      return;
    }

    let active = true;
    void client.auth
      .getUser()
      .then(({ data }) => {
        if (active) {
          setUser(data.user ?? null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setLoading(false);
        }
      });

    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      } else if (event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setIsRecovery(false);
      }
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        if (event === "SIGNED_OUT") query.clear();
        else void query.invalidateQueries();
        void router.invalidate();
      }
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [query, router]);

  const signOut = useCallback(async () => {
    const client = getSupabaseClient();
    await query.cancelQueries();
    query.clear();
    if (client) {
      await client.auth.signOut();
    }
    setUser(null);
    setIsRecovery(false);
    await router.invalidate();
  }, [query, router]);

  return (
    <StudentContext.Provider value={{ user, loading, configured, isRecovery, signOut }}>
      {children}
    </StudentContext.Provider>
  );
}
