import { createFileRoute } from "@tanstack/react-router";
import { StudentAuth } from "@/components/coder-bhaiya/student-auth";
import { csHead } from "@/lib/cs-head";
import { sanitizeRedirectPath } from "@/lib/auth-validation";

type AuthSearch = {
  mode?: "signin" | "signup" | "forgot";
  redirect?: string;
};

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => {
    const rawMode = search["mode"];
    const mode =
      rawMode === "signup" || rawMode === "forgot" || rawMode === "signin" ? rawMode : undefined;
    const rawRedirect = search["redirect"];
    const redirect =
      typeof rawRedirect === "string" ? sanitizeRedirectPath(rawRedirect, "/dashboard") : undefined;
    return {
      ...(mode ? { mode } : {}),
      ...(redirect ? { redirect } : {}),
    };
  },
  head: () =>
    csHead(
      "Student account",
      "Sign in to save your original CS curriculum progress and private mentor conversations.",
    ),
  component: AuthRoute,
});

function AuthRoute() {
  const { mode, redirect } = Route.useSearch();
  return <StudentAuth initialMode={mode ?? "signin"} redirectTo={redirect ?? "/dashboard"} />;
}
