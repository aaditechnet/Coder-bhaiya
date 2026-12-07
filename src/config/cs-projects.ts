import { csLevels, csTopics, type Stage } from "./cs-curriculum";
export interface CSProject {
  id: string;
  title: string;
  stage: Stage;
  levels: number[];
  brief: string;
  requirements: string[];
  tests: string[];
}
const p = (
  id: string,
  title: string,
  stage: Stage,
  levels: number[],
  brief: string,
  requirements: string[],
  tests: string[],
): CSProject => ({ id, title, stage, levels, brief, requirements, tests });
export const csProjects = [
  p(
    "calculator",
    "Calculator",
    "Beginner",
    [1, 2],
    "Build a command-line calculator without evaluating arbitrary strings.",
    ["Parse two numbers and an operation", "Support +, −, ×, ÷", "Explain invalid input"],
    ["2 + 3 returns 5", "Division by zero is rejected", "Letters do not crash the program"],
  ),
  p(
    "to-do-app",
    "To-Do App",
    "Beginner",
    [1, 2],
    "Organize everyday tasks in a small, accessible list.",
    ["Add and list tasks", "Mark complete", "Remove by stable ID"],
    ["Adding shows the task", "Completing changes only that task", "Empty list has a clear state"],
  ),
  p(
    "quiz-app",
    "Quiz App",
    "Beginner",
    [1, 2],
    "Present original questions and calculate a score from submitted answers.",
    ["Show choices", "Check once per question", "Restart cleanly"],
    ["Correct answer increases score", "Wrong answer does not", "Restart resets score"],
  ),
  p(
    "student-management-system",
    "Student Management System",
    "Beginner",
    [1, 2],
    "Maintain fictional student records with unique identifiers.",
    ["Create fictional records", "Find by ID", "Reject duplicates"],
    ["Record reads back", "Duplicate ID rejected", "Missing ID gives helpful result"],
  ),
  p(
    "blog",
    "Blog",
    "Intermediate",
    [5, 7, 9],
    "Build an accessible publishing application with drafts and public posts.",
    ["List and open posts", "Validate title and body", "Separate drafts from published posts"],
    ["Published post appears", "Draft remains private", "Blank title is rejected"],
  ),
  p(
    "e-commerce-frontend",
    "E-commerce frontend",
    "Intermediate",
    [5, 9],
    "Create a storefront using fictional products; no real checkout is required.",
    ["Browse products", "Manage cart quantities", "Show totals and empty states"],
    ["Quantity changes total", "Removing updates cart", "No fake payment confirmation"],
  ),
  p(
    "rest-api",
    "REST API",
    "Intermediate",
    [5, 7, 8, 9],
    "Design a versioned API for a fictional library.",
    ["CRUD book resources", "Validate input", "Document HTTP responses"],
    ["Create then retrieve a book", "Missing ID returns 404", "Unauthorized write is rejected"],
  ),
  p(
    "chat-application",
    "Chat application",
    "Intermediate",
    [8, 9],
    "Design a room-based messaging application with explicit connection states.",
    ["Join a room", "Show sender and timestamp", "Handle disconnects"],
    ["Message arrives in correct room", "Room isolation holds", "Connection loss is visible"],
  ),
  p(
    "database-application",
    "Database application",
    "Intermediate",
    [5, 7],
    "Create a fictional inventory system with safe database access.",
    ["Normalize records", "Use parameterized access", "Make changes transactional"],
    ["Created row reads back", "Rollback keeps data consistent", "Invalid IDs are handled"],
  ),
  p(
    "compiler-mini-project",
    "Compiler mini-project",
    "Advanced",
    [3, 4, 6, 12],
    "Implement a tiny arithmetic language with a lexer, parser, and interpreter.",
    ["Write a grammar", "Build an expression tree", "Report source locations"],
    ["2+3*4 gives 14", "Parentheses change precedence", "Malformed input gives a position"],
  ),
  p(
    "operating-system-concepts-project",
    "Operating-system concepts project",
    "Advanced",
    [3, 6],
    "Simulate scheduling without modifying a real operating system.",
    ["Model arrival and burst times", "Compare FIFO and round-robin", "Calculate waiting times"],
    ["All jobs finish", "Quantum is respected", "Metrics match a hand trace"],
  ),
  p(
    "distributed-application",
    "Distributed application",
    "Advanced",
    [6, 7, 8, 13],
    "Build a local two-service application that tolerates a failed dependency.",
    ["Specify message contracts", "Use idempotency keys", "Handle dependency failure"],
    [
      "Duplicate request does not duplicate work",
      "Unavailable service returns controlled error",
      "Recovery preserves records",
    ],
  ),
  p(
    "ai-application",
    "AI application",
    "Advanced",
    [3, 4, 7, 11],
    "Train a baseline on synthetic or consented data and evaluate held-out predictions.",
    ["Document data and features", "Avoid training/test leakage", "Report limitations"],
    [
      "Held-out split is separate",
      "Baseline metrics are reproducible",
      "Uncertain predictions are labelled",
    ],
  ),
  p(
    "cybersecurity-lab",
    "Cybersecurity lab",
    "Advanced",
    [6, 8, 9, 10],
    "Harden a local application you own. Never test third-party systems without authorization.",
    ["Document written scope", "Threat-model access and input", "Implement defensive checks"],
    ["Lab stays inside scope", "Invalid input rejected", "Access denial leaves no sensitive data"],
  ),
  p(
    "full-stack-production-style-application",
    "Full-stack production-style application",
    "Advanced",
    [5, 7, 8, 9, 10, 13],
    "Deliver a fictional booking application with documented operations and recovery.",
    [
      "Accessible interface and private API",
      "Transactional data and tests",
      "Deployment and rollback plan",
    ],
    [
      "Main flow reads persisted result",
      "Other users cannot read private bookings",
      "Errors reveal no secrets",
    ],
  ),
];
export const careerPaths = [
  {
    id: "software-engineer",
    title: "Software Engineer",
    levels: [1, 2, 3, 4, 5, 9],
    focus: ["Clean Code", "Testing", "Design Patterns"],
    projects: ["calculator", "rest-api", "full-stack-production-style-application"],
    practice:
      "Implement a feature from a specification, test edge cases, and review correctness and maintainability.",
  },
  {
    id: "ai-ml-engineer",
    title: "AI/ML Engineer",
    levels: [1, 2, 3, 4, 7, 11, 13],
    focus: ["Machine Learning", "Neural Networks", "AI Agents"],
    projects: ["ai-application", "distributed-application"],
    practice:
      "Compare a baseline against a learned model on held-out data; explain leakage, fairness, and deployment risks.",
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    levels: [1, 2, 3, 4, 7, 11],
    focus: ["Statistics", "Probability", "SQL"],
    projects: ["database-application", "ai-application"],
    practice:
      "Analyze a synthetic dataset and explain uncertainty, sampling assumptions, and evaluation choices.",
  },
  {
    id: "cybersecurity-engineer",
    title: "Cybersecurity Engineer",
    levels: [1, 2, 6, 8, 9, 10, 13],
    focus: ["Threat Modeling", "Secure Coding", "Network Security"],
    projects: ["cybersecurity-lab", "rest-api"],
    practice:
      "Review only a local, explicitly authorized system; prioritize and verify defensive controls.",
  },
  {
    id: "backend-engineer",
    title: "Backend Engineer",
    levels: [1, 2, 3, 5, 7, 8, 9, 10],
    focus: ["REST APIs", "Transactions", "Backend Architecture"],
    projects: ["rest-api", "database-application", "distributed-application"],
    practice:
      "Design transactional endpoints; test invalid input, authorization, retries, and failure handling.",
  },
  {
    id: "frontend-engineer",
    title: "Frontend Engineer",
    levels: [1, 2, 3, 5, 9],
    focus: ["HTML", "CSS", "React", "Web Performance"],
    projects: ["to-do-app", "e-commerce-frontend", "blog"],
    practice:
      "Build a keyboard-accessible screen with loading, empty, error, and small-screen states.",
  },
  {
    id: "full-stack-developer",
    title: "Full Stack Developer",
    levels: [1, 2, 3, 5, 7, 8, 9, 10],
    focus: ["React", "REST APIs", "Authentication"],
    projects: ["blog", "rest-api", "full-stack-production-style-application"],
    practice:
      "Trace a feature from interface through authorization and database; test the full round trip.",
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    levels: [1, 2, 6, 7, 8, 10, 13],
    focus: ["Cloud Computing", "Distributed Systems", "Network Security"],
    projects: ["distributed-application", "full-stack-production-style-application"],
    practice:
      "Compare availability, cost, and recovery choices for a service; document a tested restore procedure.",
  },
  {
    id: "devops-engineer",
    title: "DevOps Engineer",
    levels: [1, 2, 5, 6, 8, 10, 13],
    focus: ["Version Control", "Testing", "Cloud Computing"],
    projects: ["rest-api", "distributed-application"],
    practice:
      "Create a repeatable build-test-deploy workflow with rollback, monitoring, and secret handling.",
  },
  {
    id: "systems-engineer",
    title: "Systems Engineer",
    levels: [1, 2, 3, 4, 6, 8, 12, 13],
    focus: ["Computer Architecture", "Concurrency", "Operating Systems"],
    projects: ["operating-system-concepts-project", "compiler-mini-project"],
    practice:
      "Profile a bounded utility, reason about resource ownership, and test synchronization invariants.",
  },
  {
    id: "game-developer",
    title: "Game Developer",
    levels: [1, 2, 3, 4, 5, 13],
    focus: ["Computer Graphics", "Linear Algebra", "AI Fundamentals"],
    projects: ["quiz-app", "ai-application"],
    practice:
      "Prototype a game loop with deterministic input tests, collision assumptions, and frame-time measurements.",
  },
  {
    id: "research-computer-science",
    title: "Research/Computer Science",
    levels: [1, 2, 3, 4, 6, 11, 12, 13],
    focus: ["Research Methodology", "Mathematical Proofs", "Advanced Algorithms"],
    projects: ["compiler-mini-project", "ai-application", "distributed-application"],
    practice:
      "State a falsifiable question, reproduce a baseline, report limitations, and share an ethical reproducible evaluation.",
  },
];
export function recommendCareer(id: string) {
  const path = careerPaths.find((c) => c.id === id);
  if (!path) return undefined;
  const required = new Set(path.levels);
  const add = (id: number) => {
    const level = csLevels.find((l) => l.id === id);
    level?.prerequisites.forEach((p) => {
      if (!required.has(p)) {
        required.add(p);
        add(p);
      }
    });
  };
  path.levels.forEach(add);
  return {
    ...path,
    levels: csLevels.filter((l) => required.has(l.id)),
    topics: csTopics.filter((t) => required.has(t.levelId)),
    projectBriefs: csProjects.filter((p) => path.projects.includes(p.id)),
  };
}
