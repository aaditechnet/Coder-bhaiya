import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Plus, MessageCircle } from "lucide-react";
import { getSupabaseClient } from "@/integrations/supabase/client";
import { useStudent } from "@/context/student-state";
import { useLanguage } from "@/context/language-context";
import { createMentorThread, listMentorThreads, loadMentorThread } from "@/lib/cs-mentor.functions";
import { mentorQuestions, findTopic } from "@/config/cs-curriculum";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Reasoning, ReasoningTrigger, ReasoningContent } from "@/components/ai-elements/reasoning";
import { useTrackRecentVisit } from "@/hooks/use-recent-activity";
import { Mentor } from "./mentor";
import { Breadcrumbs } from "./ui-patterns";
export function CSMentor({ threadId, topicId }: { threadId?: string; topicId?: string }) {
  const { user, loading } = useStudent();
  useTrackRecentVisit(
    threadId ? `/cs-mentor-thread/${threadId}` : "/cs-mentor",
    threadId ? "Mentor Conversation" : "Ask Coder Bhaiya",
    "AI Mentor",
  );
  const navigate = useNavigate();
  const cache = useQueryClient();
  const create = useServerFn(createMentorThread);
  const list = useServerFn(listMentorThreads);
  const load = useServerFn(loadMentorThread);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const threads = useQuery({
    queryKey: ["mentor-threads", user?.id],
    enabled: Boolean(user),
    queryFn: () => list(),
  });
  const active = useQuery({
    queryKey: ["mentor-thread", user?.id, threadId],
    enabled: Boolean(user && threadId),
    queryFn: async () => {
      if (!threadId) throw new Error("Select a conversation.");
      const result = await load({ data: { id: threadId } });
      return { ...result, messages: JSON.parse(result.messagesJson) as UIMessage[] };
    },
  });
  async function newThread() {
    setBusy(true);
    setError("");
    try {
      const row = await create({ data: topicId ? { topicId } : {} });
      await cache.invalidateQueries({ queryKey: ["mentor-threads"] });
      await navigate({ to: "/cs-mentor-thread/$threadId", params: { threadId: row.id } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversation could not be created.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <Breadcrumbs
        items={[{ label: "CS Roadmap", to: "/cs-roadmap" }, { label: "Ask Coder Bhaiya" }]}
      />
      <h1 className="mt-4 text-3xl font-extrabold">Learn with Coder Bhaiya</h1>
      <p className="mt-3 text-muted-foreground">
        Patient explanations. Thoughtful hints. A little encouragement when you need it.
      </p>
      {!user ? (
        <section className="mt-8 grid items-center gap-7 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold">Your own learning conversations</h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Sign in to keep separate, private conversations for your topics and code questions.
            </p>
            <Button asChild className="mt-5" disabled={loading}>
              <Link to="/auth" search={{ redirect: "/cs-mentor" }}>
                Sign in to talk with Bhaiya
              </Link>
            </Button>
          </div>
          <Mentor
            pose="teaching"
            speech="Ask freely, beta. No question is too small when you're learning."
          />
        </section>
      ) : (
        <div className="mt-7 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="min-w-0">
            <Button onClick={newThread} disabled={busy} className="w-full">
              <Plus />
              New conversation
            </Button>
            {error && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {error}
              </p>
            )}
            {threads.error && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                Conversations could not load. Refresh to retry.
              </p>
            )}
            <nav
              aria-label="Mentor conversations"
              className="mt-4 max-h-64 space-y-2 overflow-y-auto lg:max-h-[70dvh]"
            >
              {threads.data?.map((t) => (
                <Link
                  key={t.id}
                  to="/cs-mentor-thread/$threadId"
                  params={{ threadId: t.id }}
                  className={`flex items-start gap-2 rounded-md px-3 py-3 text-sm ${threadId === t.id ? "bg-primary-soft font-semibold text-primary" : "hover:bg-accent"}`}
                >
                  <MessageCircle className="mt-0.5 size-4 shrink-0" />
                  <span className="break-words">{t.title}</span>
                </Link>
              ))}
            </nav>
            <p className="mt-4 text-xs leading-6 text-muted-foreground">
              Private account-saved history. Never paste passwords, keys, or personal student
              records.
            </p>
          </aside>
          <div className="min-w-0">
            {threadId ? (
              active.isPending ? (
                <p role="status">Loading conversation…</p>
              ) : active.error ? (
                <p role="alert" className="text-destructive">
                  Conversation unavailable. Choose another or start a new one.
                </p>
              ) : (
                active.data && (
                  <MentorChat
                    key={threadId}
                    id={threadId}
                    initial={active.data.messages}
                    topicId={active.data.thread.topic_id}
                  />
                )
              )
            ) : (
              <div className="py-5">
                <Mentor
                  compact
                  pose="explaining"
                  speech={
                    topicId
                      ? `Let's work through ${findTopic(topicId)?.title ?? "this topic"} together, beta.`
                      : "Tell me what you're working on, beta. We can start simple and build from there."
                  }
                />
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {mentorQuestions.map((q) => (
                    <p
                      key={q}
                      className="rounded-lg border border-border bg-card p-4 text-sm leading-6"
                    >
                      “{q}”
                    </p>
                  ))}
                </div>
                <Button onClick={newThread} disabled={busy} className="mt-6">
                  <Plus />
                  Start a learning conversation
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
function MentorChat({
  id,
  initial,
  topicId,
}: {
  id: string;
  initial: UIMessage[];
  topicId: string | null;
}) {
  const { language } = useLanguage();
  const cache = useQueryClient();
  const textarea = useRef<HTMLTextAreaElement>(null);
  const [input, setInput] = useState("");
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/cs-mentor",
        body: { threadId: id, language },
        headers: async () => {
          const client = getSupabaseClient();
          if (!client) return {};
          const { data } = await client.auth.getSession();
          return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
        },
      }),
    [id, language],
  );
  const { messages, sendMessage, status, stop, error } = useChat({
    id,
    messages: initial,
    transport,
    onFinish: () => {
      void cache.invalidateQueries({ queryKey: ["mentor-threads"] });
      textarea.current?.focus();
    },
  });
  const busy = status === "submitted" || status === "streaming";
  useEffect(() => {
    if (!busy) textarea.current?.focus();
  }, [busy, id]);
  return (
    <section
      aria-label="Mentor conversation"
      className="flex h-[75dvh] min-h-[500px] max-h-[950px] min-w-0 flex-col rounded-lg border border-border bg-card"
    >
      <div className="border-b border-border p-4">
        <Mentor
          compact
          pose="thumbs-up"
          speech={
            topicId
              ? `Topic: ${findTopic(topicId)?.title ?? "Computer science"}`
              : "I'm here to help you understand, not just memorize."
          }
        />
      </div>
      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="gap-5 p-5">
          {messages.length === 0 && (
            <p className="py-7 text-sm leading-7 text-muted-foreground">
              What would you like to understand today, beta?
            </p>
          )}
          {messages.map((message) => (
            <Message from={message.role} key={message.id}>
              <MessageContent
                className={
                  message.role === "user"
                    ? "group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground"
                    : "bg-transparent"
                }
              >
                {message.parts.map((part, i) =>
                  part.type === "text" ? (
                    <MessageResponse key={`${message.id}-${i}`}>{part.text}</MessageResponse>
                  ) : part.type === "reasoning" ? (
                    <Reasoning
                      key={`${message.id}-${i}`}
                      defaultOpen={false}
                      isStreaming={busy && message === messages.at(-1)}
                    >
                      <ReasoningTrigger />
                      <ReasoningContent>{part.text}</ReasoningContent>
                    </Reasoning>
                  ) : null,
                )}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && (
            <div role="status">
              <Shimmer>Bhaiya is thinking…</Shimmer>
            </div>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <p role="alert" className="border-t border-border px-5 py-3 text-sm text-destructive">
          {error.message}
        </p>
      )}
      <div className="border-t border-border p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {["Mujhe hint do, direct answer nahi.", "Is topic ka real-world example do."].map((q) => (
            <Button
              key={q}
              size="sm"
              variant="ghost"
              disabled={busy}
              className="h-auto whitespace-normal text-left text-xs"
              onClick={() => {
                setInput(q);
                textarea.current?.focus();
              }}
            >
              {q}
            </Button>
          ))}
        </div>
        <PromptInput
          onSubmit={async ({ text }) => {
            if (!text.trim() || busy) return;
            setInput("");
            await sendMessage({ text });
            textarea.current?.focus();
          }}
        >
          <PromptInputTextarea
            ref={textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or paste a small code example…"
            aria-label="Message Coder Bhaiya"
            autoFocus
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit
              status={status}
              onStop={() => stop()}
              disabled={!busy && !input.trim()}
              className="size-10 shrink-0"
            />
          </PromptInputFooter>
        </PromptInput>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          AI explanations can be wrong. Verify code and important conclusions. No code is executed
          here.
        </p>
      </div>
    </section>
  );
}
