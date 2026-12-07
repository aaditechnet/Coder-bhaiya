import { createFileRoute } from "@tanstack/react-router";
import { VisualDemo } from "@/components/coder-bhaiya/visual-demo";
export const Route = createFileRoute("/visual-learning")({
  head: () => ({
    meta: [
      { title: "Visual Learning — Coder Bhaiya" },
      {
        name: "description",
        content: "A future visual learning engine for programming concepts and algorithms.",
      },
      { property: "og:title", content: "Visual Learning — Coder Bhaiya" },
      { property: "og:description", content: "See programming concepts take shape visually." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VisualDemo,
});
