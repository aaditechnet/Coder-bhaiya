import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  Bug,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Flame,
  GitBranch,
  HelpCircle,
  LogOut,
  MessageCircle,
  RotateCcw,
  Trash2,
  Trophy,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { csLevels, csTopics, findTopic } from "@/config/cs-curriculum";
import { csProjects } from "@/config/cs-projects";
import { mentorPoses, type MentorPose } from "@/config/mentor";
import { quizQuestions } from "@/config/learning-demo";
import { useStudent } from "@/context/student-state";
import { useCSProgress } from "@/hooks/use-cs-progress";
import { isLovableHosted, MENTOR_FALLBACK_IMAGE } from "@/hooks/use-mentor-asset";
import {
  formatRelativeTime,
  useRecentActivity,
  useTrackRecentVisit,
} from "@/hooks/use-recent-activity";
import { getSupabaseClient } from "@/integrations/supabase/client";
import { validateAvatarUrl } from "@/lib/auth-validation";
import { Mentor, useMentorCopy } from "./mentor";
import { ProtectedRoute } from "./protected-route";
import { Breadcrumbs, DashboardSkeleton, EmptyState } from "./ui-patterns";

export function DebuggingPage() {
  const [fixed, setFixed] = useState(false);
  const copy = useMentorCopy();
  useTrackRecentVisit("/debugging", "Debugging Practice", "Practice");

  return (
    <main>
      <div className="section-wrap">
        <Breadcrumbs items={[{ label: "Debugging" }]} />
        <p className="eyebrow">Debugging · sample problem</p>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Every error is a clue.</h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <h2 className="text-xl font-bold">Problem</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Display a greeting in Python. The variable name must match everywhere it is used.
            </p>
            <h2 className="mt-6 font-bold">Code</h2>
            <pre className="demo-code mt-3">
              {fixed ? 'name = "Aditya"\nprint(name)' : 'name = "Aditya"\nprint(nmae)'}
            </pre>
            <h2 className="mt-6 font-bold">{fixed ? "Expected output" : "Error message"}</h2>
            <pre
              role="status"
              className={`mt-3 whitespace-pre-wrap rounded-lg border p-4 text-sm ${fixed ? "border-success-border bg-success-surface text-success" : "border-destructive/30 bg-destructive/5 text-destructive"}`}
            >
              {fixed ? "Aditya" : "NameError: name 'nmae' is not defined"}
            </pre>
            <h2 className="mt-6 font-bold">Explanation</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Python looks for a variable called nmae, but only name was defined. This is a spelling
              mismatch, not a problem with print().
            </p>
            <h2 className="mt-6 font-bold">Suggested fix</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Replace nmae with name on the second line.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => setFixed(!fixed)}>
                {fixed ? <RotateCcw /> : <CheckCircle2 />}
                {fixed ? "Reset problem" : "Show suggested fix"}
              </Button>
              <Button asChild variant="outline">
                <Link to="/coding-lab">
                  Continue to Coding Lab
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <Mentor
            pose={fixed ? "thumbs-up" : "debugging"}
            speech={fixed ? copy.success : copy.debug}
          />
        </div>
      </div>
    </main>
  );
}

export function QuizPage() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const copy = useMentorCopy();
  useTrackRecentVisit("/quiz", "Sample Concepts Quiz", "Practice");

  const score = quizQuestions.reduce((sum, q, i) => sum + (answers[i] === q.correct ? 1 : 0), 0);
  const perfect = score === quizQuestions.length;

  return (
    <main>
      <div className="section-wrap">
        <Breadcrumbs items={[{ label: "Sample Quiz" }]} />
        <p className="eyebrow">Sample quiz · this session only</p>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
          {submitted
            ? perfect
              ? copy.success
              : "Good effort, beta!"
            : "A small check-in with your concepts."}
        </h1>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            {submitted && (
              <div className="mb-8 border-b border-border pb-6">
                <p className="text-3xl font-extrabold tabular-nums text-primary">
                  {score} / {quizQuestions.length}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">
                  Correct answers · sample quiz result, not saved
                </p>
                <progress
                  aria-label="Quiz score"
                  className="mt-4 w-full accent-primary"
                  value={score}
                  max={quizQuestions.length}
                />
              </div>
            )}
            {quizQuestions.map((q, i) => (
              <fieldset key={q.question} className="mb-8">
                <legend className="mb-4 text-lg font-bold">
                  {i + 1}. {q.question}
                </legend>
                <div className="grid gap-2">
                  {q.options.map((option, j) => (
                    <label
                      key={option}
                      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-colors ${answers[i] === j ? "border-primary bg-primary-soft" : "border-border bg-card hover:bg-accent/50"}`}
                    >
                      <input
                        type="radio"
                        name={`question-${i}`}
                        checked={answers[i] === j}
                        disabled={submitted}
                        onChange={() => setAnswers({ ...answers, [i]: j })}
                        className="size-4 accent-primary"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                {submitted && (
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    <strong className="text-success">
                      Correct answer: {q.options[q.correct]}.
                    </strong>{" "}
                    {q.explanation}
                  </p>
                )}
              </fieldset>
            ))}
            <div className="flex flex-wrap gap-3">
              {submitted ? (
                <>
                  <Button asChild>
                    <Link to="/learn/$slug" params={{ slug: "python" }}>
                      Continue Learning
                      <ArrowRight />
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                  >
                    <RotateCcw />
                    Try again
                  </Button>
                </>
              ) : (
                <Button
                  disabled={Object.keys(answers).length !== quizQuestions.length}
                  onClick={() => setSubmitted(true)}
                >
                  Check answers
                  <CheckCircle2 />
                </Button>
              )}
            </div>
          </div>
          <Mentor
            pose={submitted ? (perfect ? "victory" : "thumbs-up") : "thinking"}
            speech={
              submitted
                ? perfect
                  ? copy.success
                  : "Keep practising, beta. Every attempt helps."
                : copy.lesson
            }
          />
        </div>
      </div>
    </main>
  );
}

function DashboardContent() {
  const copy = useMentorCopy();
  const navigate = useNavigate();
  const { user, signOut } = useStudent();
  const { data, summary, isFetching, error: progressError } = useCSProgress();
  const { items: recentVisits, clear: clearRecentVisits } = useRecentActivity();
  const [lovableHosted, setLovableHosted] = useState(false);

  useEffect(() => {
    setLovableHosted(isLovableHosted(window.location.hostname));
  }, []);

  const profileQuery = useQuery({
    queryKey: ["student-profile", user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      const client = getSupabaseClient();
      if (!user || !client) return null;
      const { data: row, error } = await client
        .from("profiles")
        .select("full_name,display_name,email,phone,avatar_pose,avatar_url,created_at")
        .eq("id", user.id)
        .maybeSingle();
      if (error) throw error;
      return row;
    },
  });

  if (!user) return null;

  const profile = profileQuery.data;
  const studentName =
    profile?.display_name ||
    profile?.full_name ||
    (typeof user.user_metadata?.["display_name"] === "string" &&
      user.user_metadata["display_name"]) ||
    (typeof user.user_metadata?.["full_name"] === "string" && user.user_metadata["full_name"]) ||
    user.email?.split("@")[0] ||
    user.phone ||
    "Student";

  const poseKey: MentorPose =
    profile?.avatar_pose && profile.avatar_pose in mentorPoses
      ? (profile.avatar_pose as MentorPose)
      : "thumbs-up";

  const avatarSrc =
    profile?.avatar_url && !validateAvatarUrl(profile.avatar_url)
      ? profile.avatar_url
      : lovableHosted
        ? mentorPoses[poseKey].url
        : MENTOR_FALLBACK_IMAGE;

  const joinedRaw = profile?.created_at || user.created_at;
  const joinedLabel = joinedRaw
    ? new Date(joinedRaw).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const recentSavedActivity = [...(data ?? [])]
    .sort((a, b) => Date.parse(b.completed_at) - Date.parse(a.completed_at))
    .slice(0, 5);

  const startedLevels = summary.levels.filter((level) => level.count > 0).slice(0, 4);

  const shortcuts = [
    {
      label: "CS Roadmap",
      desc: "10 structured levels",
      to: "/cs-roadmap",
      icon: GitBranch,
    },
    {
      label: "Ask Coder Bhaiya",
      desc: "Private AI tutor chat",
      to: "/cs-mentor",
      icon: MessageCircle,
    },
    {
      label: "Coding Lab",
      desc: "Run sample demos",
      to: "/coding-lab",
      icon: Code2,
    },
    {
      label: "DSA Visualizer",
      desc: "Step-by-step arrays & sort",
      to: "/dsa",
      icon: Compass,
    },
    {
      label: "Debugging",
      desc: "Spot & fix code bugs",
      to: "/debugging",
      icon: Bug,
    },
    {
      label: "Sample Quiz",
      desc: "Quick concept check",
      to: "/quiz",
      icon: HelpCircle,
    },
  ] as const;

  return (
    <main>
      <div className="section-wrap">
        <Breadcrumbs items={[{ label: "Dashboard" }]} />

        {isFetching && !data ? (
          <DashboardSkeleton />
        ) : (
          <div className="space-y-8">
            <section
              aria-label="Student overview"
              className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 shadow-card lg:flex-row lg:items-center"
            >
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src={avatarSrc}
                  alt={`${studentName} avatar`}
                  className="size-16 shrink-0 rounded-xl border border-border object-cover object-top"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = MENTOR_FALLBACK_IMAGE;
                  }}
                />
                <div className="min-w-0">
                  <p className="eyebrow">Student dashboard</p>
                  <h1 className="mt-1 truncate text-2xl font-extrabold text-foreground sm:text-3xl">
                    Welcome back, {studentName}.
                  </h1>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span>{profile?.email || user.email || profile?.phone || user.phone}</span>
                    {joinedLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3" aria-hidden="true" />
                          Joined {joinedLabel}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button asChild>
                  <Link to="/cs-roadmap">
                    Continue learning <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/profile">
                    <User className="size-4" /> Profile
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await signOut();
                    toast.success("Signed out safely.");
                    await navigate({ to: "/auth", replace: true });
                  }}
                >
                  <LogOut className="size-4" /> Sign out
                </Button>
              </div>
            </section>

            {progressError && (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
              >
                Saved learning progress could not load right now. Refresh the page to retry.
              </p>
            )}

            <section
              aria-label="Learning metrics"
              className="grid grid-cols-2 gap-4 lg:grid-cols-4"
            >
              <div className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>CS Roadmap</span>
                  <GitBranch className="size-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground sm:text-3xl">
                  {summary.percent}%
                </p>
                <Progress
                  value={summary.percent}
                  aria-label="CS roadmap completion"
                  className="mt-3 h-1.5"
                />
                <p className="mt-2 text-xs tabular-nums text-muted-foreground">
                  {summary.completed.size} / {csTopics.length} topics
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>Earned XP</span>
                  <Trophy className="size-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground sm:text-3xl">
                  {summary.xp} XP
                </p>
                <p className="mt-2 text-xs text-muted-foreground">From saved topics & practice</p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>Learning Streak</span>
                  <Flame className="size-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground sm:text-3xl">
                  {summary.streak} {summary.streak === 1 ? "day" : "days"}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">Consecutive active UTC days</p>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>Practice & Projects</span>
                  <CheckCircle2 className="size-4 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-foreground sm:text-3xl">
                  {summary.practice} / {summary.projects}
                </p>
                <p className="mt-2 text-xs tabular-nums text-muted-foreground">
                  {summary.practice} checks · {summary.projects} projects
                </p>
              </div>
            </section>

            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
              <div className="space-y-8 min-w-0">
                <section aria-label="Recently visited" className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Recently visited</h2>
                      <p className="text-xs text-muted-foreground">
                        Jump straight back into topics and labs you opened on this device.
                      </p>
                    </div>
                    {recentVisits.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={clearRecentVisits}
                        className="text-xs text-muted-foreground"
                      >
                        <Trash2 className="size-3.5" /> Clear
                      </Button>
                    )}
                  </div>

                  {recentVisits.length === 0 ? (
                    <EmptyState
                      icon={<Clock className="size-5" />}
                      title="No recent lessons opened yet"
                      description="Once you open a topic, coding lab, or language guide, your recent visits will appear here automatically."
                      action={
                        <Button asChild size="sm">
                          <Link to="/cs-roadmap">
                            Start CS Foundations <ArrowRight />
                          </Link>
                        </Button>
                      }
                    />
                  ) : (
                    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
                      {recentVisits.map((visit) => (
                        <li key={visit.path}>
                          <Link
                            to={visit.path}
                            className="flex min-h-14 items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {visit.title}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {visit.category} · {formatRelativeTime(visit.visitedAt)}
                              </p>
                            </div>
                            <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section aria-label="Learning progress by level" className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-foreground">Curriculum progress</h2>
                    <Button asChild variant="link" className="h-auto px-0 text-xs">
                      <Link to="/cs-progress">
                        Full skill tree <ArrowRight />
                      </Link>
                    </Button>
                  </div>

                  {startedLevels.length === 0 ? (
                    <EmptyState
                      icon={<BookOpen className="size-5" />}
                      title="Your roadmap progress starts at 0%"
                      description="Complete your first CS topic or practice check to track level completion, XP, and streaks."
                      action={
                        <Button asChild variant="outline" size="sm">
                          <Link
                            to="/cs-topic/$topicId"
                            params={{
                              topicId:
                                csTopics[0]?.id ?? "1-computer-foundations-computer-fundamentals",
                            }}
                          >
                            Open Level 1 Topic
                          </Link>
                        </Button>
                      }
                    />
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {startedLevels.map((lvl) => {
                        const meta = csLevels.find((c) => c.id === lvl.id);
                        return (
                          <div
                            key={lvl.id}
                            className="rounded-xl border border-border bg-card p-4 shadow-card"
                          >
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>
                                Level {lvl.id} · {meta?.stage}
                              </span>
                              <span className="font-bold tabular-nums text-foreground">
                                {lvl.percent}%
                              </span>
                            </div>
                            <h3 className="mt-1.5 truncate text-sm font-bold text-foreground">
                              {meta?.title}
                            </h3>
                            <Progress value={lvl.percent} className="mt-3 h-1.5" />
                            <p className="mt-2 text-xs tabular-nums text-muted-foreground">
                              {lvl.count} of {lvl.total} topics completed
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section aria-label="Recent saved activity" className="space-y-4">
                  <h2 className="text-xl font-bold text-foreground">Saved activity</h2>
                  {recentSavedActivity.length === 0 ? (
                    <p className="rounded-xl border border-border bg-card px-5 py-4 text-sm text-muted-foreground">
                      No saved topic completions, practice checks, or project milestones yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-card">
                      {recentSavedActivity.map((item) => {
                        const topicMatch = findTopic(item.item_id);
                        const projectMatch = csProjects.find((p) => p.id === item.item_id);
                        const label = topicMatch?.title ?? projectMatch?.title ?? item.item_id;
                        const kindLabel =
                          item.kind === "practice"
                            ? "Practice passed"
                            : item.kind === "project"
                              ? "Project completed"
                              : "Topic completed";
                        const targetTo = topicMatch
                          ? `/cs-topic/${topicMatch.id}`
                          : projectMatch
                            ? `/cs-projects`
                            : `/cs-progress`;

                        return (
                          <li key={`${item.kind}-${item.item_id}`}>
                            <Link
                              to={targetTo}
                              className="flex min-h-14 items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-accent/60"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-foreground">
                                  {label}
                                </p>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                  {kindLabel} ·{" "}
                                  {new Date(item.completed_at).toLocaleDateString("en-IN", {
                                    month: "short",
                                    day: "numeric",
                                  })}
                                </p>
                              </div>
                              <CheckCircle2 className="size-4 shrink-0 text-success" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </div>

              <div className="space-y-8 min-w-0">
                <section aria-label="Quick shortcuts" className="space-y-4">
                  <h2 className="text-xl font-bold text-foreground">Quick shortcuts</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                    {shortcuts.map(({ label, desc, to, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-card transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground">{label}</p>
                            <p className="truncate text-xs text-muted-foreground">{desc}</p>
                          </div>
                        </div>
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                      </Link>
                    ))}
                  </div>
                </section>

                <Mentor compact pose="teaching" speech={copy.dashboard} />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export function DashboardPage() {
  return (
    <ProtectedRoute
      title="Sign in to open your dashboard"
      description="Your student dashboard shows your saved progress, profile, and learning shortcuts."
    >
      <DashboardContent />
    </ProtectedRoute>
  );
}
