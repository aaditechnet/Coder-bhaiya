export const stages = ["Beginner", "Intermediate", "Advanced", "Professional", "Research"] as const;
export type Stage = (typeof stages)[number];
export interface CSModule {
  title: string;
  topics: string[];
}
export interface CSLevel {
  id: number;
  title: string;
  stage: Stage;
  prerequisites: number[];
  outcome: string;
  modules: CSModule[];
}
const m = (title: string, topics: string): CSModule => ({ title, topics: topics.split("|") });
export const csLevels: CSLevel[] = [
  {
    id: 1,
    title: "Computer & Programming Foundations",
    stage: "Beginner",
    prerequisites: [],
    outcome: "Understand your computer and turn everyday problems into small, testable programs.",
    modules: [
      m(
        "Computer foundations",
        "Computer Fundamentals|How Computers Work|Binary & Number Systems|Operating System Basics|Files, Memory & Storage|Internet Fundamentals",
      ),
      m("Problem solving", "Algorithms: Introduction|Problem Solving|Flowcharts & Pseudocode"),
      m(
        "Programming fundamentals",
        "Programming Fundamentals|Variables & Data Types|Operators|Conditions|Loops|Functions|Arrays|Strings|Input/Output|Debugging Basics",
      ),
    ],
  },
  {
    id: 2,
    title: "Programming Languages",
    stage: "Beginner",
    prerequisites: [1],
    outcome:
      "Choose one language first, then learn how the same ideas transfer across six distinct tracks.",
    modules: [
      m("C", "Syntax|Functions|Arrays|Pointers|Structures|Memory Management|File Handling"),
      m("C++", "OOP|STL|Templates|Memory|Modern C++|Advanced C++"),
      m(
        "Python",
        "Core Python|OOP|Modules|Exception Handling|File Handling|APIs|Automation|Advanced Python",
      ),
      m("Java", "Core Java|OOP|Collections|Exception Handling|Multithreading|JVM|Advanced Java"),
      m("JavaScript", "Fundamentals|DOM|Async Programming|Promises|APIs|Modern JavaScript"),
      m(
        "SQL",
        "Database Basics|SELECT|Joins|Aggregation|Subqueries|Indexing|Transactions|Database Design",
      ),
    ],
  },
  {
    id: 3,
    title: "Data Structures & Algorithms",
    stage: "Intermediate",
    prerequisites: [1, 2],
    outcome:
      "Model data, trace algorithms, justify their costs, and solve problems with the right pattern.",
    modules: [
      m(
        "Analysis & linear structures",
        "Big-O Complexity|Arrays|Linked Lists|Stacks|Queues|Hash Tables",
      ),
      m("Hierarchical & connected data", "Trees|Binary Search Trees|Heaps|Graphs"),
      m(
        "Algorithmic thinking",
        "Recursion|Backtracking|Sorting|Searching|Greedy Algorithms|Dynamic Programming|Graph Algorithms|Advanced Algorithms",
      ),
    ],
  },
  {
    id: 4,
    title: "Mathematics for Computer Science",
    stage: "Intermediate",
    prerequisites: [1],
    outcome: "Connect mathematical reasoning to correct programs, data analysis, and AI.",
    modules: [
      m(
        "Discrete reasoning",
        "Discrete Mathematics|Logic|Sets|Relations|Functions|Combinatorics|Graph Theory|Mathematical Proofs",
      ),
      m("Data & AI mathematics", "Probability|Linear Algebra|Statistics"),
    ],
  },
  {
    id: 5,
    title: "Object-Oriented Programming & Software Engineering",
    stage: "Intermediate",
    prerequisites: [2, 3],
    outcome:
      "Build maintainable software with good abstractions, tests, version control, and collaboration.",
    modules: [
      m(
        "Object-oriented design",
        "OOP Concepts|Classes & Objects|Encapsulation|Inheritance|Polymorphism|Abstraction",
      ),
      m("Code quality", "SOLID Principles|Design Patterns|Clean Code|Testing|Debugging"),
      m(
        "Team engineering",
        "Version Control|Git & GitHub|Software Development Life Cycle|Agile|Code Reviews",
      ),
    ],
  },
  {
    id: 6,
    title: "Computer Systems",
    stage: "Advanced",
    prerequisites: [2, 3],
    outcome: "Understand the hardware and operating-system mechanisms behind running programs.",
    modules: [
      m(
        "Hardware & instructions",
        "Computer Organization|CPU|Memory|Assembly Basics|Machine Code|Computer Architecture",
      ),
      m("Execution & coordination", "Processes|Threads|Concurrency|Scheduling|Synchronization"),
      m("Operating-system services", "Operating Systems|Virtual Memory|File Systems"),
    ],
  },
  {
    id: 7,
    title: "Databases & Data Systems",
    stage: "Advanced",
    prerequisites: [2, 3],
    outcome:
      "Design reliable data models and explain how databases keep queries fast and changes consistent.",
    modules: [
      m("Model & store", "Relational Databases|SQL|DBMS Architecture|ER Models|Normalization"),
      m("Query & reliability", "Transactions|Indexing|Query Optimization"),
      m("Beyond one database", "NoSQL|Distributed Databases|Data Warehousing"),
    ],
  },
  {
    id: 8,
    title: "Computer Networks",
    stage: "Advanced",
    prerequisites: [1, 6],
    outcome:
      "Trace a request across the internet and reason about protocols, security, and failure.",
    modules: [
      m("Network foundations", "Network Fundamentals|OSI Model|TCP/IP|IP Addressing|DNS|Routing"),
      m("Application communication", "HTTP/HTTPS|WebSockets|APIs"),
      m("Connected systems", "Network Security|Distributed Systems Basics"),
    ],
  },
  {
    id: 9,
    title: "Web & Application Development",
    stage: "Professional",
    prerequisites: [5, 7, 8],
    outcome:
      "Design, build, test, and plan deployment of accessible applications from browser to data store.",
    modules: [
      m("Frontend", "HTML|CSS|JavaScript|React"),
      m(
        "Backend",
        "REST APIs|Authentication|Authorization|Backend Architecture|Node.js / Java Spring Boot|Databases|API Security",
      ),
      m(
        "Advanced application architecture",
        "Microservices|Caching|Message Queues|Web Performance",
      ),
    ],
  },
  {
    id: 10,
    title: "Cybersecurity",
    stage: "Professional",
    prerequisites: [6, 8, 9],
    outcome:
      "Protect users and systems through defensive design and safe, explicitly authorized exercises.",
    modules: [
      m(
        "Security foundations",
        "Security Fundamentals|Authentication|Authorization|Cryptography|Threat Modeling",
      ),
      m(
        "Defensive engineering",
        "Secure Coding|Web Security|Network Security|Vulnerability Concepts",
      ),
      m(
        "Authorized investigation",
        "Digital Forensics Basics|Ethical Hacking Fundamentals|Security Testing",
      ),
    ],
  },
  {
    id: 11,
    title: "Artificial Intelligence & Machine Learning",
    stage: "Professional",
    prerequisites: [3, 4, 7],
    outcome:
      "Build and evaluate learning systems, with attention to data quality, uncertainty, and responsible use.",
    modules: [
      m(
        "AI & classical learning",
        "AI Fundamentals|Search Algorithms|Machine Learning|Supervised Learning|Unsupervised Learning|Regression|Classification|Clustering",
      ),
      m(
        "Neural & perception systems",
        "Neural Networks|Deep Learning|CNN|NLP|Computer Vision|Reinforcement Learning",
      ),
      m("Generative systems", "Generative AI|LLM Fundamentals|AI Agents"),
    ],
  },
  {
    id: 12,
    title: "Programming Languages & Compilers",
    stage: "Research",
    prerequisites: [3, 4, 6],
    outcome:
      "Design a tiny language and trace source text through parsing, interpretation, optimization, and runtime.",
    modules: [
      m(
        "Language foundations",
        "Programming Language Concepts|Syntax|Semantics|Grammars|Type Systems",
      ),
      m(
        "Translation pipeline",
        "Lexical Analysis|Parsing|Interpreters|Compilers|Intermediate Representation|Optimization",
      ),
      m("Execution models", "Virtual Machines|Garbage Collection|Runtime Systems"),
    ],
  },
  {
    id: 13,
    title: "Advanced Computer Science",
    stage: "Research",
    prerequisites: [6, 8, 10, 11, 12],
    outcome:
      "Investigate complex systems and communicate reproducible research with clear assumptions and limitations.",
    modules: [
      m(
        "Large-scale computing",
        "Distributed Systems|Cloud Computing|Parallel Computing|Multithreading|High Performance Computing",
      ),
      m(
        "Specialized systems",
        "Computer Graphics|Robotics|Computer Vision|Advanced Networking|Advanced Security|Advanced AI",
      ),
      m("Research practice", "Research Methodology"),
    ],
  },
];
export const topicSlug = (title: string) =>
  title
    .toLowerCase()
    .replace(/\+\+/g, "pp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const csTopics = csLevels.flatMap((level) =>
  level.modules.flatMap((module) =>
    module.topics.map((title) => ({
      id: `${level.id}-${topicSlug(module.title)}-${topicSlug(title)}`,
      title,
      levelId: level.id,
      module: module.title,
    })),
  ),
);
export type CSTopic = (typeof csTopics)[number];
export const findTopic = (id: string) => csTopics.find((t) => t.id === id);
export const curriculumCopy = {
  en: {
    roadmap: "🎓 World-Class CS Roadmap",
    welcome: "One concept at a time, beta. Your journey starts here.",
    learn: "Learn",
    visualize: "Visualize",
    code: "Code",
    debug: "Debug",
    practice: "Practice",
    challenge: "Challenge",
    complete: "Mark topic complete",
    mentor: "Ask Coder Bhaiya",
  },
  hi: {
    roadmap: "🎓 विश्व-स्तरीय CS रोडमैप",
    welcome: "एक-एक कॉन्सेप्ट सीखो, बेटा। तुम्हारी यात्रा यहीं शुरू होती है।",
    learn: "सीखें",
    visualize: "देखें",
    code: "कोड",
    debug: "डिबग",
    practice: "अभ्यास",
    challenge: "चुनौती",
    complete: "टॉपिक पूरा करें",
    mentor: "Coder Bhaiya से पूछें",
  },
  hinglish: {
    roadmap: "🎓 World-Class CS Roadmap",
    welcome: "Ek concept ek baar, beta. Tumhari journey yahin se shuru hoti hai.",
    learn: "Seekho",
    visualize: "Dekho",
    code: "Code",
    debug: "Debug",
    practice: "Practice",
    challenge: "Challenge",
    complete: "Topic complete karo",
    mentor: "Coder Bhaiya se poocho",
  },
};
export const mentorQuestions = [
  "Ye concept simple language me samjhao.",
  "Is code ko line by line explain karo.",
  "Mere code me error kaha hai?",
  "Is algorithm ki complexity kya hai?",
  "Iska better solution kya hai?",
  "Mujhe hint do, direct answer nahi.",
  "Is topic ka real-world example do.",
];
