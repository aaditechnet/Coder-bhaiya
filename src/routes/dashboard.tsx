import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/coder-bhaiya/practice-pages";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Student Dashboard — Coder Bhaiya" },
      {
        name: "description",
        content: "View your Coder Bhaiya progress, XP, streak, and learning shortcuts.",
      },
      { property: "og:title", content: "Student Dashboard — Coder Bhaiya" },
      { property: "og:description", content: "Choose your next learning step with Coder Bhaiya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});
