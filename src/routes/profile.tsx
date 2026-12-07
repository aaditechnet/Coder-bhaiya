import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/coder-bhaiya/protected-route";
import { StudentProfile } from "@/components/coder-bhaiya/student-profile";
import { Breadcrumbs } from "@/components/coder-bhaiya/ui-patterns";
import { csHead } from "@/lib/cs-head";

export const Route = createFileRoute("/profile")({
  head: () =>
    csHead(
      "Your Profile",
      "Manage your Coder Bhaiya student profile, phone number, avatar, and password.",
    ),
  component: ProfileRoute,
});

function ProfileRoute() {
  return (
    <ProtectedRoute
      title="Sign in to view your profile"
      description="Your profile, contact details, and password settings are private to your student account."
    >
      <main className="section-wrap max-w-4xl">
        <Breadcrumbs items={[{ label: "Dashboard", to: "/dashboard" }, { label: "Profile" }]} />
        <p className="eyebrow">Student profile</p>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Your account & settings</h1>
        <div className="mt-8">
          <StudentProfile />
        </div>
      </main>
    </ProtectedRoute>
  );
}
