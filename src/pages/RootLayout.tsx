import { useQueryClient } from "@tanstack/react-query";
import { Outlet, ScrollRestoration, useRevalidator } from "react-router";
import { useEffect, useState } from "react";

import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { SessionContext } from "@/components/SessionContext";
import { usePageMeta } from "@/lib/page-meta";

export function RootLayout() {
  const queryClient = useQueryClient();
  const { revalidate } = useRevalidator();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      setUser(session?.user ?? null);
      setLoading(false);
      void revalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => {
      if (active) { setUser(data.user); setLoading(false); }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [revalidate, queryClient]);
  usePageMeta();

  return (
    <>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <SessionContext.Provider value={{ user, loading }}><Outlet /></SessionContext.Provider>
      <ScrollRestoration />
    </>
  );
}
