import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Trophy, GitBranch, Flame, Target } from "lucide-react";
import { toast } from "sonner";
import { csLevels, csTopics } from "@/config/cs-curriculum";
import { careerPaths, recommendCareer, csProjects } from "@/config/cs-projects";
import { useCSProgress } from "@/hooks/use-cs-progress";
import { useTrackRecentVisit } from "@/hooks/use-recent-activity";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Mentor } from "./mentor";
import { Breadcrumbs } from "./ui-patterns";
export function CSCareers() {
  const [selected, setSelected] = useState("software-engineer");
  const path = recommendCareer(selected);
  useTrackRecentVisit("/cs-careers", "CS Career Paths", "Career Guide");
  return (
    <main className="section-wrap">
      <Breadcrumbs
        items={[{ label: "CS Roadmap", to: "/cs-roadmap" }, { label: "Career Paths" }]}
      />
      <h1 className="mt-4 text-3xl font-extrabold">Choose your career direction</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        A shared CS foundation opens many doors. Explore the skills and projects for the work you
        want to do.
      </p>
      <div className="mt-8 grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
        <nav className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1" aria-label="Career paths">
          {careerPaths.map((c) => (
            <Button
              key={c.id}
              variant={selected === c.id ? "secondary" : "outline"}
              className="h-auto min-h-12 justify-between whitespace-normal text-left"
              aria-pressed={selected === c.id}
              onClick={() => setSelected(c.id)}
            >
              {c.title}
              <ArrowRight />
            </Button>
          ))}
        </nav>
        {path && (
          <section className="min-w-0">
            <h2 className="text-2xl font-extrabold">{path.title}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{path.practice}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {path.focus.map((f) => (
                <span key={f} className="rounded-md bg-accent px-3 py-2 text-xs font-semibold">
                  {f}
                </span>
              ))}
            </div>
            <h3 className="mt-8 text-lg font-bold">Recommended topics & prerequisites</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {path.topics.length} topics · prerequisite levels included · recommendations, not job
              guarantees
            </p>
            <div className="mt-4 space-y-3">
              {path.levels.map((l) => (
                <details key={l.id} className="border-b border-border py-3">
                  <summary className="cursor-pointer text-sm font-semibold">
                    Level {l.id} — {l.title}
                  </summary>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {path.topics
                      .filter((t) => t.levelId === l.id)
                      .map((t) => (
                        <li key={t.id}>
                          <Link
                            to="/cs-topic/$topicId"
                            params={{ topicId: t.id }}
                            className="block rounded-md px-3 py-2 text-sm text-primary hover:bg-accent"
                          >
                            {t.module} · {t.title}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </details>
              ))}
            </div>
            <h3 className="mt-8 text-lg font-bold">Portfolio projects</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {path.projectBriefs.map((p) => (
                <Link
                  key={p.id}
                  to="/cs-projects"
                  search={{ project: p.id }}
                  className="rounded-lg border border-border bg-card p-4 hover:bg-accent"
                >
                  <h4 className="font-bold">{p.title}</h4>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{p.brief}</p>
                </Link>
              ))}
            </div>
            <h3 className="mt-7 font-bold">Focused practice</h3>
            <p className="mt-2 leading-7 text-muted-foreground">{path.practice}</p>
          </section>
        )}
      </div>
    </main>
  );
}
export function CSProjects({ project }: { project?: string }) {
  const { user, data, save } = useCSProgress();
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  useTrackRecentVisit("/cs-projects", "Project Studio", "Projects");
  return (
    <main className="section-wrap">
      <Breadcrumbs
        items={[{ label: "CS Roadmap", to: "/cs-roadmap" }, { label: "Project Studio" }]}
      />
      <h1 className="mt-4 text-3xl font-extrabold">Project studio</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Move from small programs to production-minded systems. Each original brief includes
        requirements and acceptance tests.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {["All", "Beginner", "Intermediate", "Advanced"].map((s) => (
          <Button
            key={s}
            variant={filter === s ? "default" : "outline"}
            aria-pressed={filter === s}
            onClick={() => setFilter(s)}
          >
            {s}
          </Button>
        ))}
      </div>
      {notice && (
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          {notice}
        </p>
      )}
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {csProjects
          .filter((p) => filter === "All" || p.stage === filter)
          .map((p) => {
            const done = data?.some((i) => i.kind === "project" && i.item_id === p.id);
            return (
              <article
                key={p.id}
                id={p.id}
                className={`rounded-lg border bg-card p-6 ${project === p.id ? "border-primary" : "border-border"}`}
              >
                <p className="text-xs font-bold text-primary">
                  {p.stage} · Levels {p.levels.join(", ")}
                </p>
                <h2 className="mt-3 text-xl font-extrabold">{p.title}</h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{p.brief}</p>
                <details open={project === p.id} className="mt-4">
                  <summary className="cursor-pointer text-sm font-semibold">
                    Requirements & acceptance tests
                  </summary>
                  <h3 className="mt-4 text-sm font-bold">Build requirements</h3>
                  <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                    {p.requirements.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  <h3 className="mt-4 text-sm font-bold">Acceptance tests</h3>
                  <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                    {p.tests.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs leading-6 text-muted-foreground">
                    Build and test this project in your own development environment. Completion is
                    self-reported, not automatically graded.
                  </p>
                </details>
                <div className="mt-5 flex flex-wrap gap-2">
                  {user ? (
                    <Button
                      variant={done ? "secondary" : "outline"}
                      disabled={busy === p.id}
                      onClick={async () => {
                        setBusy(p.id);
                        try {
                          await save(p.id, "project", !done);
                          const msg = done
                            ? "Project marked for review."
                            : "Self-reported project completion saved.";
                          setNotice(msg);
                          toast.success(msg);
                        } catch (e) {
                          const msg =
                            e instanceof Error ? e.message : "Project progress could not be saved.";
                          setNotice(msg);
                          toast.error(msg);
                        } finally {
                          setBusy(null);
                        }
                      }}
                    >
                      <Check />
                      {done ? "Completed · review" : "Mark project complete"}
                    </Button>
                  ) : (
                    <Button asChild variant="outline">
                      <Link to="/auth">Sign in to track project</Link>
                    </Button>
                  )}
                  <Button asChild variant="ghost">
                    <Link to="/cs-mentor">
                      Discuss with Bhaiya
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
      </div>
    </main>
  );
}
export function CSProgress() {
  const { summary, user, isFetching, error } = useCSProgress();
  useTrackRecentVisit("/cs-progress", "CS Skill Tree", "Progress");
  const badges = [
    { name: "First step", earned: summary.completed.size >= 1, rule: "Complete your first topic" },
    {
      name: "Practice starter",
      earned: summary.practice >= 1,
      rule: "Pass your first knowledge check",
    },
    {
      name: "Project builder",
      earned: summary.projects >= 1,
      rule: "Finish your first self-reported project",
    },
    {
      name: "Foundation complete",
      earned: summary.levels.find((l) => l.id === 1)?.percent === 100,
      rule: "Complete every Level 1 topic",
    },
  ];
  return (
    <main className="section-wrap">
      <Breadcrumbs
        items={[{ label: "CS Roadmap", to: "/cs-roadmap" }, { label: "CS Skill Tree" }]}
      />
      <h1 className="mt-4 text-3xl font-extrabold">Your CS skill tree</h1>
      <p className="mt-3 text-muted-foreground">Real steps. Real practice. Your own pace.</p>
      {!user && (
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <p className="text-sm">Sign in to save and restore your learning progress.</p>
          <Button asChild>
            <Link to="/auth">Student sign in</Link>
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-4 text-destructive">
          Your saved progress could not load. Please refresh.
        </p>
      )}
      {isFetching && (
        <p role="status" className="mt-3 text-sm">
          Loading saved progress…
        </p>
      )}
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          { label: "Curriculum", value: `${summary.percent}%`, icon: GitBranch },
          { label: "Earned XP", value: summary.xp, icon: Trophy },
          { label: "Learning streak", value: `${summary.streak} days`, icon: Flame },
          {
            label: "Practice score",
            value: `${summary.practice}/${csTopics.length}`,
            icon: Target,
          },
          {
            label: "Projects complete",
            value: `${summary.projects}/${csProjects.length}`,
            icon: Check,
          },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4 shadow-card">
            <s.icon className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-extrabold tabular-nums">{s.value}</p>
            <p className="mt-2 text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-6 text-muted-foreground">
        XP: 10 per completed topic, 20 per passed knowledge check, 100 per self-reported project.
        Streak counts consecutive UTC days with a new saved completion.
      </p>
      <h2 className="mt-10 text-xl font-extrabold">Computer science skill tree</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Recommended prerequisites connect the levels; topics remain open for exploration.
      </p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {csLevels.map((l) => {
          const p = summary.levels.find((p) => p.id === l.id);
          return (
            <li
              key={l.id}
              className={`rounded-lg border bg-card p-5 ${p?.percent === 100 ? "border-success-border" : "border-border"}`}
            >
              <p className="text-xs font-bold text-primary">
                Level {l.id} · {l.stage}
              </p>
              <h3 className="mt-3 font-bold leading-6">{l.title}</h3>
              <p className="mt-3 text-xs text-muted-foreground">
                {l.prerequisites.length
                  ? `← Levels ${l.prerequisites.join(" + ")}`
                  : "Root · start here"}
              </p>
              <Progress
                className="mt-4 h-2"
                value={p?.percent ?? 0}
                aria-label={`${l.title} skill progress`}
              />
              <div className="mt-3 flex justify-between text-xs tabular-nums text-muted-foreground">
                <span>
                  {p?.count ?? 0}/{p?.total ?? 0} topics
                </span>
                <strong>{p?.percent ?? 0}%</strong>
              </div>
              <Button asChild variant="link" className="mt-3 h-auto px-0 text-xs">
                <Link
                  to="/cs-topic/$topicId"
                  params={{
                    topicId: csTopics.find((t) => t.levelId === l.id)?.id ?? csTopics[0]?.id ?? "",
                  }}
                >
                  Explore skill
                  <ArrowRight />
                </Link>
              </Button>
            </li>
          );
        })}
      </ol>
      <h2 className="mt-10 text-xl font-bold">Language-wise progress</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {csLevels
          .find((l) => l.id === 2)
          ?.modules.map((m) => {
            const topics = csTopics.filter((t) => t.levelId === 2 && t.module === m.title);
            const count = topics.filter((t) => summary.completed.has(t.id)).length;
            return (
              <div key={m.title} className="border-b border-border pb-4">
                <div className="flex justify-between text-sm">
                  <strong>{m.title}</strong>
                  <span>
                    {count}/{topics.length}
                  </span>
                </div>
                <Progress
                  value={(count / topics.length) * 100}
                  className="mt-3 h-2"
                  aria-label={`${m.title} progress`}
                />
              </div>
            );
          })}
      </div>
      <h2 className="mt-9 text-xl font-bold">DSA progress</h2>
      <p className="mt-3 text-sm tabular-nums">
        {summary.levels.find((l) => l.id === 3)?.count ?? 0} / 18 DSA topics completed
      </p>
      <h2 className="mt-9 text-xl font-bold">Badges</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {badges.map((b) => (
          <div
            key={b.name}
            className={`rounded-lg border p-4 ${b.earned ? "border-success-border bg-success-surface" : "border-border bg-card"}`}
          >
            <Trophy className={`size-6 ${b.earned ? "text-success" : "text-muted-foreground"}`} />
            <h3 className="mt-3 font-bold">{b.name}</h3>
            <p className="mt-2 text-xs leading-6 text-muted-foreground">{b.rule}</p>
            <p className="mt-2 text-xs font-bold">{b.earned ? "Earned" : "Not yet earned"}</p>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <Mentor
          compact
          pose="thumbs-up"
          speech="Progress isn't a race, beta. Understanding one idea deeply is worth more than rushing through ten."
        />
      </div>
    </main>
  );
}
