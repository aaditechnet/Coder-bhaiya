import { createFileRoute } from "@tanstack/react-router";
import { LabDemo } from "@/components/coder-bhaiya/lab-demo";
export const Route = createFileRoute("/coding-lab")({
  head: () => ({
    meta: [
      { title: "Coding Lab — Coder Bhaiya" },
      {
        name: "description",
        content: "A future workspace for understanding, debugging and practising code.",
      },
      { property: "og:title", content: "Coding Lab — Coder Bhaiya" },
      {
        property: "og:description",
        content: "A focused workspace for future guided coding practice.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LabDemo,
});
