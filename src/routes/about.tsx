import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/coder-bhaiya/page-shell";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Coder Bhaiya" },
      {
        name: "description",
        content:
          "Why Coder Bhaiya is making programming easier and more accessible for every student.",
      },
      { property: "og:title", content: "About — Coder Bhaiya" },
      {
        property: "og:description",
        content: "Patient, friendly programming education for every curious student.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});
function AboutPage() {
  return (
    <PageIntro
      eyebrow="Why Coder Bhaiya"
      title="Programming education that feels human."
      description="Coder Bhaiya aims to make programming easier and more accessible for every student—with patience, clear explanations and encouragement instead of pressure."
    >
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-lg bg-accent text-primary">
          <HeartHandshake />
        </span>
        <p className="max-w-md text-sm leading-6 text-muted-foreground">
          Every learner deserves a guide who makes questions feel welcome.
        </p>
      </div>
      <Button asChild size="xl" className="mt-8">
        <Link to="/learn">
          Start your journey <ArrowRight />
        </Link>
      </Button>
    </PageIntro>
  );
}
