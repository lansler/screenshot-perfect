import type { QueryClient } from "@tanstack/react-query";
import { redirect, replace, type LoaderFunctionArgs, type RouteObject } from "react-router";

import { supabase } from "@/integrations/supabase/client";
import { pageMeta } from "@/lib/page-meta";
import { profileQuery } from "@/lib/profile-query";
import { Dashboard } from "@/pages/Dashboard";
import { ErrorPage } from "@/pages/ErrorPage";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";
import { ResetPassword } from "@/pages/ResetPassword";
import { RootLayout } from "@/pages/RootLayout";
import { SignIn } from "@/pages/SignIn";
import { SignUp } from "@/pages/SignUp";

// A guard's redirect must take the place of the guarded URL in history, or Back would bounce.
// On first load, Back/Forward and revalidation the address bar already shows that URL, so
// replace it. During an in-app navigation it still shows the previous page, so keep that one.
function guardRedirect(request: Request, to: string) {
  return window.location.pathname === new URL(request.url).pathname ? replace(to) : redirect(to);
}

// Sign-in and sign-up are only for signed-out visitors.
async function signedOutOnly({ request }: LoaderFunctionArgs) {
  const { data } = await supabase.auth.getUser();
  if (data.user) throw guardRedirect(request, "/app");
  return null;
}

export function createRoutes(queryClient: QueryClient): RouteObject[] {
  // This check only decides what to show. Row Level Security protects the data itself.
  async function dashboardLoader({ request }: LoaderFunctionArgs) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw guardRedirect(request, "/auth");
    await queryClient.ensureQueryData(profileQuery(data.user.id));
    return { user: data.user };
  }

  return [
    {
      path: "/",
      element: <RootLayout />,
      errorElement: <ErrorPage />,
      // Nothing but the page background while the first load checks the session.
      HydrateFallback: () => null,
      children: [
        { index: true, element: <Home />, handle: { meta: pageMeta.home } },
        { path: "auth", element: <SignIn />, loader: signedOutOnly, handle: { meta: pageMeta.signIn } },
        { path: "signup", element: <SignUp />, loader: signedOutOnly, handle: { meta: pageMeta.signUp } },
        { path: "reset-password", element: <ResetPassword />, handle: { meta: pageMeta.resetPassword } },
        { path: "app", element: <Dashboard />, loader: dashboardLoader, handle: { meta: pageMeta.dashboard } },
        { path: "*", element: <NotFound /> },
      ],
    },
  ];
}
