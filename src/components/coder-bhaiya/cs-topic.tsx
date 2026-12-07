import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Play,
  RotateCcw,
  BookOpen,
  Eye,
  Code2,
  Bug,
  Brain,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { csLevels, csTopics, curriculumCopy, type CSTopic } from "@/config/cs-curriculum";
import { capsuleFor } from "@/config/cs-capsules";
import { dsaLessons } from "@/config/cs-dsa";
import { csProjects } from "@/config/cs-projects";
import { useLanguage } from "@/context/language-context";
import { useCSProgress } from "@/hooks/use-cs-progress";
import { useTrackRecentVisit } from "@/hooks/use-recent-activity";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Mentor } from "./mentor";
import { Breadcrumbs } from "./ui-patterns";

export function CSTopicPage({ topic }: { topic: CSTopic }) {
  const { language } = useLanguage();
  const copy = curriculumCopy[language];
  const level = csLevels.find((l) => l.id === topic.levelId);
  const capsule = capsuleFor(topic.title, topic.module, topic.levelId);
  const dsa = topic.levelId === 3 ? dsaLessons[topic.title] : undefined;
  const { user, summary, save, data } = useCSProgress();
  useTrackRecentVisit(
    `/cs-topic/${topic.id}`,
    topic.title,
    `Level ${topic.levelId} · ${topic.module}`,
  );
  const [depth, setDepth] = useState("Beginner");
  const [step, setStep] = useState(0);
  const [codeLanguage, setCodeLanguage] = useState("Python");
  const [showFix, setShowFix] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const original = dsa
    ? codeLanguage === "Python"
      ? dsa.python
      : dsa.javascript
    : `# Concept study: ${topic.title}\n# ${capsule.example}\n# Write a small implementation in your own development environment.\n# Check the assumptions and expected result before running it.`;
  const [editedCode, setEditedCode] = useState<string | null>(null);
  const [output, setOutput] = useState("");
  const index = csTopics.findIndex((t) => t.id === topic.id);
  const next = csTopics[index + 1];
  const previous = csTopics[index - 1];
  const visual = dsa?.visual ?? [
    capsule.simple,
    capsule.example,
    "Check the assumptions and trace each operation.",
    "Compare the observed result with the expected behavior.",
  ];
  const quiz = dsa?.quiz ?? {
    question: `Which explanation best describes ${topic.title}?`,
    options: [
      capsule.simple,
      "It always works without any constraints, tests, or failure handling.",
      "It is unrelated to designing or understanding software.",
    ],
    answer: 0,
  };
  const completed = summary.completed.has(topic.id);
  const passed = data?.some((i) => i.kind === "practice" && i.item_id === topic.id);
  async function record(kind: "topic" | "practice", complete = true) {
    setBusy(true);
    setNotice("");
    try {
      await save(topic.id, kind, complete);
      const msg =
        kind === "topic"
          ? complete
            ? "Topic completion saved."
            : "Topic marked for review."
          : "Practice result saved.";
      setNotice(msg);
      toast.success(msg);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Progress could not be saved. Try again.";
      setNotice(msg);
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <Breadcrumbs
        items={[
          { label: "CS Roadmap", to: "/cs-roadmap" },
          { label: `Level ${topic.levelId}`, to: "/cs-roadmap" },
          { label: topic.title },
        ]}
      />
      <div className="mt-4 grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="min-w-0">
          <p className="eyebrow">
            LEVEL {topic.levelId} · {level?.stage}
          </p>
          <h2 className="mt-2 text-base font-bold leading-6">{level?.title}</h2>
          <h3 className="mt-6 text-xs font-bold uppercase text-muted-foreground">{topic.module}</h3>
          <nav
            aria-label="Module topics"
            className="mt-3 max-h-72 space-y-1 overflow-y-auto lg:max-h-[65dvh]"
          >
            {csTopics
              .filter((t) => t.levelId === topic.levelId && t.module === topic.module)
              .map((t) => (
                <Link
                  key={t.id}
                  to="/cs-topic/$topicId"
                  params={{ topicId: t.id }}
                  className={`flex items-center justify-between gap-2 rounded-md px-3 py-3 text-sm ${t.id === topic.id ? "bg-primary-soft font-bold text-primary" : "text-muted-foreground hover:bg-accent"}`}
                  aria-current={t.id === topic.id ? "page" : undefined}
                >
                  {t.title}
                  {summary.completed.has(t.id) && (
                    <Check className="size-3 shrink-0 text-success" />
                  )}
                </Link>
              ))}
          </nav>
        </aside>
        <div className="min-w-0">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">{topic.module}</p>
              <h1 className="mt-2 text-3xl font-extrabold leading-tight">{topic.title}</h1>
            </div>
            <Button asChild variant="outline">
              <Link to="/cs-mentor" search={{ topic: topic.id }}>
                {copy.mentor}
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {level?.prerequisites.length
              ? `Recommended foundation: Levels ${level.prerequisites.join(", ")}`
              : "No prior coding experience needed."}
          </p>
          <div className="mt-6">
            <Mentor compact pose="explaining" speech={copy.welcome} />
          </div>
          <Tabs defaultValue="learn" className="mt-7">
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-muted p-1 sm:grid-cols-3 md:grid-cols-6">
              {(
                [
                  { key: "learn", icon: BookOpen },
                  { key: "visualize", icon: Eye },
                  { key: "code", icon: Code2 },
                  { key: "debug", icon: Bug },
                  { key: "practice", icon: Brain },
                  { key: "challenge", icon: Trophy },
                ] as const
              ).map((t) => (
                <TabsTrigger key={t.key} value={t.key} className="min-h-11 gap-1.5 text-xs">
                  <t.icon className="size-3.5" />
                  {copy[t.key]}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="learn" className="mt-7">
              <div className="flex flex-wrap gap-2">
                {["Beginner", "Intermediate", "Advanced"].map((d) => (
                  <Button
                    key={d}
                    variant={depth === d ? "secondary" : "ghost"}
                    aria-pressed={depth === d}
                    onClick={() => setDepth(d)}
                  >
                    {d}
                  </Button>
                ))}
              </div>
              <h2 className="mt-6 text-xl font-bold">{depth} explanation</h2>
              <p className="mt-3 text-base leading-8">
                {dsa
                  ? depth === "Beginner"
                    ? dsa.simple
                    : depth === "Intermediate"
                      ? dsa.intermediate
                      : dsa.advanced
                  : depth === "Beginner"
                    ? capsule.simple
                    : depth === "Intermediate"
                      ? capsule.deeper
                      : capsule.advanced}
              </p>
              {dsa && (
                <>
                  <h3 className="mt-7 font-bold">A familiar analogy</h3>
                  <p className="mt-2 leading-7 text-muted-foreground">{dsa.analogy}</p>
                </>
              )}
              <h3 className="mt-7 font-bold">Concrete example</h3>
              <p className="mt-2 leading-7 text-muted-foreground">
                {dsa?.example ?? capsule.example}
              </p>
              {topic.levelId === 4 && (
                <p className="mt-6 rounded-lg border border-border bg-muted/50 p-4 text-sm leading-7 text-muted-foreground">
                  Connect this mathematical model to code: define the inputs, state the assumptions,
                  and test a small example before applying it to larger datasets or AI models.
                </p>
              )}
              {topic.levelId === 10 && (
                <p className="mt-6 rounded-lg border border-border bg-muted/50 p-4 text-sm leading-7 text-foreground">
                  Only use systems you own or have explicit written permission to test. Work in an
                  isolated local training environment and focus on defensive improvements.
                </p>
              )}
            </TabsContent>
            <TabsContent value="visualize" className="mt-7">
              <h2 className="text-xl font-bold">{dsa ? "Step-by-step trace" : "Concept flow"}</h2>
              <ol className="mt-6 space-y-3" aria-label="Concept steps">
                {visual.map((v, i) => (
                  <li
                    key={v}
                    className={`flex min-h-16 items-center gap-4 rounded-lg border p-4 ${i === step ? "border-primary bg-primary-soft" : "border-border bg-card"}`}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-6">{v}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous visualization step"
                  disabled={step === 0}
                  onClick={() => setStep((s) => s - 1)}
                >
                  <ArrowLeft />
                </Button>
                <Button
                  aria-label="Next visualization step"
                  disabled={step === visual.length - 1}
                  onClick={() => setStep((s) => s + 1)}
                >
                  <Play />
                  Next step
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Reset visualization"
                  onClick={() => setStep(0)}
                >
                  <RotateCcw />
                </Button>
                <span className="self-center text-sm tabular-nums text-muted-foreground">
                  {step + 1} / {visual.length}
                </span>
              </div>
            </TabsContent>
            <TabsContent value="code" className="mt-7">
              <h2 className="text-xl font-bold">{dsa ? "Example code" : "Implementation study"}</h2>
              {dsa && (
                <>
                  <h3 className="mt-5 font-semibold">Pseudocode</h3>
                  <pre className="demo-code mt-3">{dsa.pseudocode}</pre>
                  <div className="mt-5 flex gap-2">
                    {["Python", "JavaScript"].map((l) => (
                      <Button
                        key={l}
                        variant={codeLanguage === l ? "secondary" : "ghost"}
                        aria-pressed={codeLanguage === l}
                        onClick={() => {
                          setCodeLanguage(l);
                          setEditedCode(null);
                          setOutput("");
                        }}
                      >
                        {l}
                      </Button>
                    ))}
                  </div>
                </>
              )}
              <label htmlFor="cs-code" className="mt-5 block text-sm font-semibold">
                {dsa ? codeLanguage : "Your study notes"}
              </label>
              <Textarea
                id="cs-code"
                value={editedCode ?? original}
                onChange={(e) => setEditedCode(e.target.value)}
                className="mt-3 min-h-64 bg-code font-mono text-sm leading-7 text-code-text"
              />
              <div className="mt-4 flex flex-wrap gap-3">
                {dsa && (
                  <Button
                    onClick={() =>
                      setOutput(
                        (editedCode ?? original) === original
                          ? `Supplied example trace (not code execution):\n${visual.join("\n")}`
                          : "Custom code is not executed. Restore the example to view its supplied trace.",
                      )
                    }
                  >
                    <Play />
                    Preview supplied example
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditedCode(null);
                    setOutput("");
                  }}
                >
                  <RotateCcw />
                  Restore
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/coding-lab">
                    Open existing coding lab
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
              {output && (
                <pre
                  role="status"
                  className="mt-4 whitespace-pre-wrap rounded-lg border border-border bg-muted p-4 text-sm leading-7"
                >
                  {output}
                </pre>
              )}
              {dsa && (
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="font-bold">Time complexity</h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{dsa.time}</p>
                  </div>
                  <div>
                    <h3 className="font-bold">Space complexity</h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{dsa.space}</p>
                  </div>
                </div>
              )}
            </TabsContent>
            <TabsContent value="debug" className="mt-7">
              <h2 className="text-xl font-bold">{dsa ? "Find the bug" : "Debugging checklist"}</h2>
              {dsa ? (
                <>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    Trace each numbered line. Compare the intended result with the actual state
                    change.
                  </p>
                  <pre className="demo-code mt-4">
                    {dsa.bug
                      .split("\n")
                      .map((l, i) => `${String(i + 1).padStart(2, " ")}  ${l}`)
                      .join("\n")}
                  </pre>
                  <Button className="mt-5" variant="outline" onClick={() => setShowFix((v) => !v)}>
                    {showFix ? "Hide solution" : "Reveal explanation & fix"}
                    <Bug />
                  </Button>
                  {showFix && (
                    <div className="mt-5">
                      <p className="leading-7">{dsa.fixExplanation}</p>
                      <h3 className="mt-5 font-bold">Corrected solution</h3>
                      <pre className="demo-code mt-3">{dsa.fixed}</pre>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-7">
                    <li>Write the expected behavior for this example: {capsule.example}</li>
                    <li>Reduce the failing input to the smallest reproducible case.</li>
                    <li>Check assumptions, inputs, state changes, and boundary conditions.</li>
                    <li>Change one cause at a time and add a regression test.</li>
                  </ol>
                  <Button asChild variant="outline" className="mt-5">
                    <Link to="/debugging">
                      Try the existing debugging exercise
                      <ArrowRight />
                    </Link>
                  </Button>
                </>
              )}
            </TabsContent>
            <TabsContent value="practice" className="mt-7">
              <h2 className="text-xl font-bold">Check your understanding</h2>
              <p className="mt-4 font-semibold leading-7">{quiz.question}</p>
              <div className="mt-4 grid gap-3">
                {quiz.options.map((option, i) => (
                  <Button
                    key={option}
                    variant={answer === i ? "secondary" : "outline"}
                    className="h-auto min-h-12 justify-start whitespace-normal py-3 text-left leading-6"
                    aria-pressed={answer === i}
                    disabled={checked}
                    onClick={() => setAnswer(i)}
                  >
                    {option}
                  </Button>
                ))}
              </div>
              <Button
                className="mt-5"
                disabled={answer === null || checked}
                onClick={() => {
                  setChecked(true);
                  if (answer === quiz.answer && user) void record("practice");
                }}
              >
                Check answer
              </Button>
              {checked && (
                <div role="status" className="mt-4 text-sm leading-7">
                  <p className={answer === quiz.answer ? "text-success" : "text-destructive"}>
                    {answer === quiz.answer
                      ? "Excellent beta! You understood the concept."
                      : "Good effort, beta. Review the explanation and try again."}
                  </p>
                  {answer !== quiz.answer && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setChecked(false);
                        setAnswer(null);
                      }}
                    >
                      Try again
                    </Button>
                  )}
                  {!user && answer === quiz.answer && <p>Sign in to save this practice result.</p>}
                </div>
              )}
              {passed && <p className="mt-3 text-sm text-success">Practice passed and saved.</p>}
              <h3 className="mt-7 font-bold">Practice ladder</h3>
              <ol className="mt-4 list-decimal space-y-4 pl-5 text-sm leading-7">
                {(
                  dsa?.practice ?? [
                    `Easy: Explain ${topic.title} using the concrete example above.`,
                    `Medium: Apply it to a small inventory or student-record problem.`,
                    `Hard: Identify a failure case and design a test for it.`,
                    `Interview-level: Compare alternatives and justify your choice under explicit constraints.`,
                  ]
                ).map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            </TabsContent>
            <TabsContent value="challenge" className="mt-7">
              <h2 className="text-xl font-bold">Build something with this idea</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                {dsa?.project ??
                  `Create a small demonstration of ${topic.title.toLowerCase()}. Document assumptions, show a concrete example, and test at least one boundary case.`}
              </p>
              <h3 className="mt-6 font-bold">Connected projects</h3>
              <div className="mt-4 space-y-3">
                {csProjects
                  .filter((p) => p.levels.includes(topic.levelId))
                  .map((p) => (
                    <Link
                      key={p.id}
                      to="/cs-projects"
                      search={{ project: p.id }}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 text-sm font-semibold hover:bg-accent"
                    >
                      <span>
                        {p.title}
                        <span className="mt-1 block text-xs font-normal text-muted-foreground">
                          {p.stage}
                        </span>
                      </span>
                      <ArrowRight className="size-4 shrink-0" />
                    </Link>
                  ))}
              </div>
              {!csProjects.some((p) => p.levels.includes(topic.levelId)) && (
                <Link to="/cs-projects" className="text-primary">
                  Explore the project studio
                </Link>
              )}
            </TabsContent>
          </Tabs>
          <div className="mt-9 border-t border-border pt-6">
            <div className="flex flex-wrap items-center gap-3">
              {user ? (
                <Button
                  disabled={busy}
                  variant={completed ? "secondary" : "default"}
                  onClick={() => record("topic", !completed)}
                >
                  <Check />
                  {completed ? "Completed · mark for review" : copy.complete}
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/auth">Sign in to save completion</Link>
                </Button>
              )}
              {previous && (
                <Button asChild variant="ghost">
                  <Link to="/cs-topic/$topicId" params={{ topicId: previous.id }}>
                    <ArrowLeft />
                    Previous
                  </Link>
                </Button>
              )}
              {next && (
                <Button asChild variant="outline">
                  <Link to="/cs-topic/$topicId" params={{ topicId: next.id }}>
                    Next topic
                    <ArrowRight />
                  </Link>
                </Button>
              )}
            </div>
            {notice && (
              <p role="status" className="mt-3 text-sm text-muted-foreground">
                {notice}
              </p>
            )}
            <p className="mt-4 text-xs text-muted-foreground">
              Topic completion is self-reported; knowledge checks are scored separately. Example
              previews never execute custom code.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
