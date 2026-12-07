import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useStudent } from "@/context/student-state";
import { sanitizeRedirectPath } from "@/lib/auth-validation";
import { Button } from "@/components/ui/button";

export function ProtectedRoute({
  children,
  title = "Sign in required",
  description = "Sign in to your student account to access this page.",
}: {
  children: ReactNode;
  title?: string;
  description?: string;
}) {
  const { user, loading, configured } = useStudent();
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  const redirectTarget = sanitizeRedirectPath(pathname, "/dashboard");

  useEffect(() => {
    if (!loading && configured && !user) {
      void navigate({
        to: "/auth",
        search: { redirect: redirectTarget },
        replace: true,
      });
    }
  }, [loading, configured, user, navigate, redirectTarget]);

  if (loading) {
    return (
      <main className="section-wrap max-w-2xl">
        <p role="status" className="text-sm text-muted-foreground">
          Checking your session…
        </p>
      </main>
    );
  }

  if (!configured) {
    return (
      <main className="section-wrap max-w-2xl">
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="flex items-center gap-3 text-primary">
            <ShieldAlert className="size-5 shrink-0" />
            <h1 className="text-xl font-extrabold text-foreground">Supabase setup required</h1>
          </div>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Protected student pages require real Supabase authentication. Configure{" "}
            <code className="font-mono text-xs">VITE_SUPABASE_URL</code> and{" "}
            <code className="font-mono text-xs">VITE_SUPABASE_PUBLISHABLE_KEY</code> in your
            environment to enable sign-in, profiles, and saved progress.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/auth">Open account status</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="section-wrap max-w-2xl">
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/auth" search={{ redirect: redirectTarget }}>
                Sign in to continue
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/">Go home</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
