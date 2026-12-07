import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Search,
  GitBranch,
  BriefcaseBusiness,
  FolderCode,
} from "lucide-react";
import { csLevels, csTopics, stages, curriculumCopy } from "@/config/cs-curriculum";
import { useLanguage } from "@/context/language-context";
import { useCSProgress } from "@/hooks/use-cs-progress";
import { useTrackRecentVisit } from "@/hooks/use-recent-activity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Mentor } from "./mentor";
import { Breadcrumbs } from "./ui-patterns";

export function CSRoadmap() {
  const { language } = useLanguage();
  const copy = curriculumCopy[language];
  const { summary, user, error } = useCSProgress();
  useTrackRecentVisit("/cs-roadmap", "World-Class CS Roadmap", "Curriculum");
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("All levels");
  const [expanded, setExpanded] = useState<number[]>([1]);
  const visible = csLevels.filter(
    (l) =>
      (stage === "All levels" || l.stage === stage) &&
      `${l.title} ${l.modules.flatMap((m) => m.topics).join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <main>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
          <Breadcrumbs items={[{ label: "CS Roadmap" }]} />
          <div className="mt-5 grid items-center gap-7 lg:grid-cols-[1fr_360px]">
            <div>
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-primary">
                <GraduationCap className="size-5" /> A foundation for your future
              </div>
              <h1 className="max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">
                World-Class CS Roadmap
              </h1>
              <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
                From “I know nothing about coding” to designing, building, debugging, securing, and
                deploying real-world systems.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link
                    to="/cs-topic/$topicId"
                    params={{
                      topicId: csTopics[0]?.id ?? "1-computer-foundations-computer-fundamentals",
                    }}
                  >
                    Start with the foundations
                    <ArrowRight />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/cs-progress">
                    <GitBranch />
                    My skill tree
                  </Link>
                </Button>
              </div>
              <p className="mt-5 text-xs leading-6 text-muted-foreground">
                Original curriculum inspired by the academic breadth of MIT, Stanford, CMU, and UC
                Berkeley. Independent and not university-affiliated.
              </p>
            </div>
            <Mentor compact pose="teaching" speech={copy.welcome} />
          </div>
          <ol aria-label="Learning journey" className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {stages.map((s, i) => (
              <li
                key={s}
                className="flex items-center gap-2 border-t-2 border-primary/25 pt-3 text-sm"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span className="font-semibold">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-9 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="min-w-0">
          <h2 className="text-sm font-bold">Your learning journey</h2>
          <p className="mt-2 text-sm tabular-nums text-muted-foreground">
            {csLevels.length} levels · {csTopics.length} topics
          </p>
          <div className="mt-5 flex items-center justify-between text-sm">
            <span>Curriculum completion</span>
            <strong className="tabular-nums">{summary.percent}%</strong>
          </div>
          <Progress
            value={summary.percent}
            aria-label="Curriculum completion"
            className="mt-3 h-2"
          />
          <p className="mt-2 text-xs tabular-nums text-muted-foreground">
            {summary.completed.size} topics complete
          </p>
          {!user && (
            <Button asChild variant="link" className="mt-2 h-auto px-0 text-xs">
              <Link to="/auth">
                Sign in to save progress
                <ArrowRight />
              </Link>
            </Button>
          )}
          {error && (
            <p role="alert" className="mt-3 text-xs text-destructive">
              Progress couldn’t load. Please refresh.
            </p>
          )}
          <nav aria-label="Curriculum navigation" className="mt-7 flex flex-wrap gap-2 lg:flex-col">
            <Button asChild variant="secondary" className="justify-start">
              <Link to="/cs-roadmap">
                <BookOpen />
                Curriculum
              </Link>
            </Button>
            <Button asChild variant="ghost" className="justify-start">
              <Link to="/cs-careers">
                <BriefcaseBusiness />
                Career paths
              </Link>
            </Button>
            <Button asChild variant="ghost" className="justify-start">
              <Link to="/cs-projects">
                <FolderCode />
                Project studio
              </Link>
            </Button>
            <Button asChild variant="ghost" className="justify-start">
              <Link to="/cs-progress">
                <GitBranch />
                CS skill tree
              </Link>
            </Button>
            <Button asChild variant="ghost" className="justify-start">
              <Link to="/cs-mentor">
                Ask Coder Bhaiya
                <ArrowRight />
              </Link>
            </Button>
          </nav>
        </aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold">A complete computer science journey</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Build foundations first. Explore at your own pace.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                aria-label="Search curriculum topics"
                placeholder="Find a topic or subject…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-10 pl-9"
              />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2" aria-label="Filter by skill level">
            {["All levels", ...stages].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={stage === s ? "default" : "outline"}
                aria-pressed={stage === s}
                onClick={() => setStage(s)}
              >
                {s}
              </Button>
            ))}
          </div>
          <div className="mt-6 space-y-4">
            {visible.map((level) => {
              const status = summary.levels.find((s) => s.id === level.id);
              const open = expanded.includes(level.id);
              const topics = csTopics.filter((t) => t.levelId === level.id);
              return (
                <article
                  key={level.id}
                  className="overflow-hidden rounded-xl border border-border bg-card shadow-card"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                      <span
                        className={`flex size-11 shrink-0 items-center justify-center rounded-lg font-extrabold tabular-nums ${level.id % 3 === 1 ? "accent-blue" : level.id % 3 === 2 ? "accent-violet" : "accent-cyan"}`}
                      >
                        {String(level.id).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className="text-primary">LEVEL {level.id}</span>
                          <span className="text-muted-foreground">
                            · {level.stage} · {topics.length} topics
                          </span>
                          {status?.percent === 100 && (
                            <span className="flex items-center gap-1 text-success">
                              <Check className="size-3" />
                              Complete
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold leading-7">{level.title}</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {level.outcome}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`${open ? "Collapse" : "Expand"} level ${level.id}`}
                        aria-expanded={open}
                        onClick={() =>
                          setExpanded((prev) =>
                            open ? prev.filter((id) => id !== level.id) : [...prev, level.id],
                          )
                        }
                      >
                        {open ? <ChevronDown /> : <ChevronRight />}
                      </Button>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                      <p className="text-xs text-muted-foreground">
                        {level.prerequisites.length
                          ? `Recommended first: Levels ${level.prerequisites.join(", ")}`
                          : "No prerequisites · absolute beginners welcome"}
                      </p>
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                        {status?.count ?? 0} / {topics.length} complete
                      </span>
                    </div>
                    <Progress
                      value={status?.percent ?? 0}
                      aria-label={`Level ${level.id} completion`}
                      className="mt-3 h-1.5"
                    />
                  </div>
                  {open && (
                    <div className="border-t border-border bg-muted/40 px-5 py-5 sm:px-6">
                      {level.modules.map((module) => (
                        <section key={module.title} className="mb-5 last:mb-0">
                          <h4 className="mb-3 text-sm font-bold">{module.title}</h4>
                          <ul className="grid gap-2 sm:grid-cols-2">
                            {topics
                              .filter((t) => t.module === module.title)
                              .map((topic) => (
                                <li key={topic.id}>
                                  <Link
                                    to="/cs-topic/$topicId"
                                    params={{ topicId: topic.id }}
                                    className="flex min-h-11 items-center justify-between gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    <span>{topic.title}</span>
                                    {summary.completed.has(topic.id) ? (
                                      <Check className="size-4 shrink-0 text-success" />
                                    ) : (
                                      <ArrowRight className="size-3 shrink-0 text-muted-foreground" />
                                    )}
                                  </Link>
                                </li>
                              ))}
                          </ul>
                        </section>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
            {visible.length === 0 && (
              <p role="status" className="py-12 text-center text-muted-foreground">
                No topics match your search. Try a shorter word or another level.
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
