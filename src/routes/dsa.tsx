import { createFileRoute } from "@tanstack/react-router";
import { VisualDemo } from "@/components/coder-bhaiya/visual-demo";
export const Route = createFileRoute("/dsa")({
  head: () => ({
    meta: [
      { title: "DSA Practice — Coder Bhaiya" },
      {
        name: "description",
        content: "A dedicated future space for practising data structures and algorithms.",
      },
      { property: "og:title", content: "DSA Practice — Coder Bhaiya" },
      { property: "og:description", content: "Build problem-solving confidence step by step." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VisualDemo,
});
