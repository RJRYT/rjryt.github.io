import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Code2,
  Flame,
  HelpCircle,
  Layers,
  RefreshCw,
  Server,
  Sparkles,
  Trophy,
  Wand2,
  XCircle,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import GamePageShell, { readStorage, writeStorage } from "./GamePageShell";

export const QUIZ_STATS_STORAGE_KEY = "rjryt:quiz-stats";

export const QUIZ_TRACKS = [
  {
    id: "fundamentals",
    title: "React Fundamentals",
    badge: "Core",
    icon: Code2,
    description: "JSX, Virtual DOM, Fragments, reconciliation keys, and state batching.",
  },
  {
    id: "hooks",
    title: "Hooks & Rendering",
    badge: "Intermediate",
    icon: Layers,
    description: "useEffect lifecycles, stale closures, refs, memoization, and StrictMode.",
  },
  {
    id: "mern",
    title: "MERN & Web Security",
    badge: "Full-Stack",
    icon: Server,
    description: "Node event loop, MongoDB indexing, HTTP semantics, and auth hardening.",
  },
  {
    id: "boss",
    title: "Mixed Boss Rush",
    badge: "10 Questions",
    icon: Zap,
    description: "A curated 10-question gauntlet spanning React, hooks, Node, and databases.",
  },
];

const QUESTION_BANK = {
  fundamentals: [
    {
      id: "f1",
      question: "What does JSX compile down to under the hood?",
      hint: "Think about what React imports or uses in the automatic runtime.",
      explanation:
        "JSX is syntactic sugar for `React.createElement` / `_jsx(...)` calls that return plain JavaScript object descriptions of the UI.",
      options: [
        { label: "A", text: "Direct innerHTML template strings", isCorrect: false },
        { label: "B", text: "JavaScript function calls creating element objects", isCorrect: true },
        { label: "C", text: "Shadow DOM web components", isCorrect: false },
        { label: "D", text: "Compiled WebAssembly nodes", isCorrect: false },
      ],
    },
    {
      id: "f2",
      question: "Why should you avoid using array index as a `key` in dynamic lists?",
      code: `{items.map((item, idx) => (\n  <Row key={idx} item={item} />\n))}`,
      hint: "Consider what happens when an item is inserted or removed at the top.",
      explanation:
        "If items reorder or get inserted, index keys stay tied to positions rather than data identity, causing stale local state or mis-matched DOM updates.",
      options: [
        { label: "A", text: "React throws a syntax error in production", isCorrect: false },
        { label: "B", text: "It disables CSS transitions globally", isCorrect: false },
        {
          label: "C",
          text: "Reordering or inserting items can bind component state to the wrong item",
          isCorrect: true,
        },
        { label: "D", text: "Keys are only allowed to be UUIDs", isCorrect: false },
      ],
    },
    {
      id: "f3",
      question: "What will `count` display after clicking the button once in React 18?",
      code: `const [count, setCount] = useState(0);\nconst onClick = () => {\n  setCount(count + 1);\n  setCount(count + 1);\n};`,
      hint: "Both calls read the same `count` snapshot from the current render.",
      explanation:
        "Because `count` is captured from the current render (`0`), both calls schedule `setCount(1)`. Use `setCount(c => c + 1)` to increment twice.",
      options: [
        { label: "A", text: "1", isCorrect: true },
        { label: "B", text: "2", isCorrect: false },
        { label: "C", text: "0", isCorrect: false },
        { label: "D", text: "Throws an infinite loop warning", isCorrect: false },
      ],
    },
    {
      id: "f4",
      question: "What does `<>...</>` (React Fragment) accomplish?",
      hint: "Helpful when returning sibling elements without cluttering CSS layouts.",
      explanation:
        "Fragments let a component return multiple sibling elements without injecting an extra wrapper node into the DOM.",
      options: [
        { label: "A", text: "Automatically memoizes child props", isCorrect: false },
        { label: "B", text: "Groups children without adding an extra DOM node", isCorrect: true },
        { label: "C", text: "Code-splits the component lazily", isCorrect: false },
        { label: "D", text: "Renders children inside a React Portal", isCorrect: false },
      ],
    },
    {
      id: "f5",
      question: "Why does mutating a state array in-place with `.push()` often fail to re-render?",
      hint: "How does React compare previous and next state?",
      explanation:
        "React uses `Object.is` reference comparison. Mutating the existing array keeps the same object reference, so React assumes nothing changed.",
      options: [
        { label: "A", text: "`.push()` is asynchronous in strict mode", isCorrect: false },
        { label: "B", text: "Arrays are frozen by Babel", isCorrect: false },
        {
          label: "C",
          text: "React bails out when the object reference is identical",
          isCorrect: true,
        },
        { label: "D", text: "State arrays only accept strings", isCorrect: false },
      ],
    },
    {
      id: "f6",
      question: "Which pattern preserves state when toggling between two different forms?",
      hint: "Think about how React decides whether to unmount or reuse a component instance.",
      explanation:
        "Giving each instance a distinct `key` (or rendering conditionally in separate tree positions) tells React to reset state cleanly instead of reusing it.",
      options: [
        { label: "A", text: "Pass a unique `key` prop per form mode", isCorrect: true },
        { label: "B", text: "Wrap both forms in `React.Fragment`", isCorrect: false },
        { label: "C", text: "Set `tabIndex={0}` on the container", isCorrect: false },
        { label: "D", text: "Store the form inputs in `document.title`", isCorrect: false },
      ],
    },
  ],
  hooks: [
    {
      id: "h1",
      question: "What does returning a function from `useEffect` do?",
      code: `useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, []);`,
      hint: "It runs before re-running the effect and when the component unmounts.",
      explanation:
        "The cleanup function runs before the next effect execution (if dependencies change) and on unmount, preventing memory leaks and stale listeners.",
      options: [
        { label: "A", text: "Exports a custom hook dynamically", isCorrect: false },
        {
          label: "B",
          text: "Acts as a cleanup callback on unmount or dependency change",
          isCorrect: true,
        },
        { label: "C", text: "Forces synchronous rendering", isCorrect: false },
        { label: "D", text: "Catches runtime errors inside children", isCorrect: false },
      ],
    },
    {
      id: "h2",
      question: "What bug exists in this `useEffect` interval?",
      code: `const [sec, setSec] = useState(0);\nuseEffect(() => {\n  const id = setInterval(() => setSec(sec + 1), 1000);\n  return () => clearInterval(id);\n}, []);`,
      hint: "Look closely at the empty dependency array and `sec + 1`.",
      explanation:
        "The callback closes over the initial `sec` (`0`), so every tick sets `sec` to `1`. Using `setSec(s => s + 1)` fixes the stale closure.",
      options: [
        { label: "A", text: "`setInterval` cannot be used inside `useEffect`", isCorrect: false },
        { label: "B", text: "Stale closure: `sec` stays stuck at 1", isCorrect: true },
        { label: "C", text: "It clears the interval before the first tick", isCorrect: false },
        { label: "D", text: "It crashes if `sec` is a number", isCorrect: false },
      ],
    },
    {
      id: "h3",
      question: "When should you prefer `useRef` over `useState`?",
      hint: "Consider whether updating the value needs to paint new pixels on screen.",
      explanation:
        "`useRef` holds a mutable `.current` value across renders without triggering a re-render—ideal for DOM references, timer IDs, or previous values.",
      options: [
        { label: "A", text: "Whenever you want to trigger a UI re-render", isCorrect: false },
        { label: "B", text: "To share global state across routes", isCorrect: false },
        {
          label: "C",
          text: "For mutable values (like timer IDs or DOM nodes) that shouldn't re-render",
          isCorrect: true,
        },
        { label: "D", text: "To replace `useEffect` for API calls", isCorrect: false },
      ],
    },
    {
      id: "h4",
      question: "Why does React 18 `<StrictMode>` invoke effects twice in development?",
      hint: "It's testing resilience, not a bug.",
      explanation:
        "Development StrictMode mounts, cleans up, and re-mounts components to expose missing effect cleanups (such as unclosed WebSockets or intervals).",
      options: [
        { label: "A", text: "To double-fetch API data for caching", isCorrect: false },
        { label: "B", text: "Because Vite HMR injects two roots", isCorrect: false },
        { label: "C", text: "To surface missing cleanup logic before production", isCorrect: true },
        { label: "D", text: "Only when `useMemo` is omitted", isCorrect: false },
      ],
    },
    {
      id: "h5",
      question: "Which scenario actually benefits from `useCallback`?",
      hint: "Wrapping every function blindly adds overhead.",
      explanation:
        "`useCallback` stabilizes a function's identity so memoized children (`React.memo`) or effect dependency arrays don't treat it as brand new on every render.",
      options: [
        {
          label: "A",
          text: "Passing a handler to a `React.memo`-wrapped child or effect dependency",
          isCorrect: true,
        },
        { label: "B", text: "Making inline `onClick` handlers compile faster", isCorrect: false },
        { label: "C", text: "Preventing async promises from rejecting", isCorrect: false },
        { label: "D", text: "Replacing `try/catch` blocks", isCorrect: false },
      ],
    },
    {
      id: "h6",
      question: "What does `useLayoutEffect` guarantee compared to `useEffect`?",
      hint: "Timing relative to browser paint.",
      explanation:
        "`useLayoutEffect` runs synchronously after DOM mutations but before the browser paints—useful for measuring layout without visual flicker.",
      options: [
        { label: "A", text: "It runs inside a Web Worker", isCorrect: false },
        { label: "B", text: "It runs only on initial server-side rendering", isCorrect: false },
        {
          label: "C",
          text: "It runs synchronously after DOM updates and before browser paint",
          isCorrect: true,
        },
        { label: "D", text: "It skips cleanup on unmount", isCorrect: false },
      ],
    },
  ],
  mern: [
    {
      id: "m1",
      question:
        "Why does adding an index on a high-read MongoDB field dramatically speed up queries?",
      hint: "Compare scanning every document vs navigating a sorted B-tree.",
      explanation:
        "Indexes maintain a compact sorted B-tree structure so MongoDB locates matching documents directly instead of performing a full collection scan (`COLLSCAN`).",
      options: [
        { label: "A", text: "It converts JSON documents into static HTML", isCorrect: false },
        {
          label: "B",
          text: "It allows B-tree lookups instead of full collection scans",
          isCorrect: true,
        },
        { label: "C", text: "It bypasses schema validation in Mongoose", isCorrect: false },
        { label: "D", text: "It compresses images stored in GridFS", isCorrect: false },
      ],
    },
    {
      id: "m2",
      question: "Where should an Express error-handling middleware be mounted?",
      code: `app.use(express.json());\napp.use("/api", routes);\napp.use((err, req, res, next) => { ... });`,
      hint: "Express executes middleware in registration order.",
      explanation:
        "Error-handling middleware (with 4 parameters `err, req, res, next`) must be registered after routes so `next(err)` flows down to it.",
      options: [
        { label: "A", text: "Before `express.json()`", isCorrect: false },
        { label: "B", text: "Inside `package.json` scripts", isCorrect: false },
        { label: "C", text: "After all routes and standard middleware", isCorrect: true },
        { label: "D", text: "Only inside `GET` route handlers", isCorrect: false },
      ],
    },
    {
      id: "m3",
      question:
        "Why store refresh/session tokens in `HttpOnly; Secure; SameSite=Lax` cookies rather than `localStorage`?",
      hint: "Think about XSS scripts running in the page.",
      explanation:
        "`HttpOnly` cookies cannot be read via `document.cookie` by injected XSS JavaScript, reducing token theft risk compared to `localStorage`.",
      options: [
        {
          label: "A",
          text: "`localStorage` clears every 5 minutes automatically",
          isCorrect: false,
        },
        {
          label: "B",
          text: "`HttpOnly` cookies are inaccessible to client-side JS during XSS attacks",
          isCorrect: true,
        },
        { label: "C", text: "Cookies support unlimited 50 MB payloads", isCorrect: false },
        { label: "D", text: "Browsers encrypt `localStorage` with RSA keys", isCorrect: false },
      ],
    },
    {
      id: "m4",
      question: "What happens if you run heavy synchronous CPU work on Node.js's main thread?",
      hint: "Node.js executes JavaScript on a single main event loop thread.",
      explanation:
        "Blocking the single event loop prevents Node from serving any other incoming HTTP requests, timers, or I/O callbacks until the loop clears.",
      options: [
        {
          label: "A",
          text: "Node automatically spawns a new CPU core per request",
          isCorrect: false,
        },
        { label: "B", text: "Only static files slow down", isCorrect: false },
        {
          label: "C",
          text: "The event loop stalls, blocking all concurrent requests",
          isCorrect: true,
        },
        { label: "D", text: "Express switches to UDP automatically", isCorrect: false },
      ],
    },
    {
      id: "m5",
      question: "Which HTTP status code best fits a rate-limited API endpoint?",
      hint: "In the 4xx client-throttling range.",
      explanation:
        "`429 Too Many Requests` signals that the client exceeded the allowed request rate (ideally paired with a `Retry-After` header).",
      options: [
        { label: "A", text: "204 No Content", isCorrect: false },
        { label: "B", text: "304 Not Modified", isCorrect: false },
        { label: "C", text: "429 Too Many Requests", isCorrect: true },
        { label: "D", text: "502 Bad Gateway", isCorrect: false },
      ],
    },
    {
      id: "m6",
      question:
        "What is the main risk of `Cache-Control: public, max-age=31536000, immutable` on `index.html`?",
      hint: "Compare hashed JS/CSS assets vs the HTML entrypoint.",
      explanation:
        "If `index.html` is cached for a year, returning users keep loading old hashed bundle filenames after you deploy new code. Only content-hashed assets should be immutable.",
      options: [
        {
          label: "A",
          text: "Users get stuck on stale `index.html` pointing to old deployments",
          isCorrect: true,
        },
        { label: "B", text: "CSS variables stop working in dark mode", isCorrect: false },
        { label: "C", text: "Service workers refuse to register", isCorrect: false },
        { label: "D", text: "Browsers strip `<meta>` tags", isCorrect: false },
      ],
    },
  ],
};

function buildQuestionsForTrack(trackId) {
  if (trackId !== "boss") {
    return QUESTION_BANK[trackId] || QUESTION_BANK.fundamentals;
  }
  const combined = [
    ...QUESTION_BANK.fundamentals.slice(0, 3),
    ...QUESTION_BANK.hooks.slice(0, 4),
    ...QUESTION_BANK.mern.slice(0, 3),
  ];
  return combined;
}

function getRankTitle(accuracy) {
  if (accuracy === 100) return "Staff Frontend Architect";
  if (accuracy >= 80) return "Senior React & MERN Engineer";
  if (accuracy >= 60) return "Solid Full-Stack Builder";
  if (accuracy >= 40) return "Rising Console.Logger";
  return "Certified Stack Apprentice";
}

const PACE_WINDOW_SEC = 15;

const ReactQuiz = () => {
  const reduceMotion = useReducedMotion();
  const [activeTrack, setActiveTrack] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selectedLabel, setSelectedLabel] = useState(null);
  const [eliminatedLabels, setEliminatedLabels] = useState([]);
  const [lifeline5050Left, setLifeline5050Left] = useState(1);
  const [hintsLeft, setHintsLeft] = useState(2);
  const [showHint, setShowHint] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  const [answersLog, setAnswersLog] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [paceSeconds, setPaceSeconds] = useState(PACE_WINDOW_SEC);
  const [stats, setStats] = useState({});

  const questionStartRef = useRef(Date.now());

  useEffect(() => {
    const saved = readStorage(QUIZ_STATS_STORAGE_KEY, {});
    if (saved && typeof saved === "object") setStats(saved);
  }, []);

  const question = questions[currentIndex];
  const hasAnswered = selectedLabel !== null;

  useEffect(() => {
    if (!activeTrack || quizComplete || hasAnswered) return undefined;
    questionStartRef.current = Date.now();
    setPaceSeconds(PACE_WINDOW_SEC);

    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - questionStartRef.current) / 1000);
      setPaceSeconds(Math.max(0, PACE_WINDOW_SEC - elapsed));
    }, 250);

    return () => window.clearInterval(interval);
  }, [activeTrack, currentIndex, hasAnswered, quizComplete]);

  const startTrack = useCallback((trackId) => {
    const list = buildQuestionsForTrack(trackId);
    setActiveTrack(trackId);
    setQuestions(list);
    setCurrentIndex(0);
    setScore(0);
    setPoints(0);
    setStreak(0);
    setBestStreak(0);
    setSelectedLabel(null);
    setEliminatedLabels([]);
    setLifeline5050Left(1);
    setHintsLeft(2);
    setShowHint(false);
    setQuizComplete(false);
    setAnswersLog([]);
    setShowReview(false);
  }, []);

  const handleSelect = useCallback(
    (option) => {
      if (!question || hasAnswered || eliminatedLabels.includes(option.label)) return;
      setSelectedLabel(option.label);

      const isCorrect = option.isCorrect;
      let earned = 0;

      if (isCorrect) {
        const nextStreak = streak + 1;
        const speedBonus = paceSeconds > 0 ? Math.round((paceSeconds / PACE_WINDOW_SEC) * 50) : 0;
        const streakBonus = Math.min(3, nextStreak - 1) * 25;
        earned = 100 + speedBonus + streakBonus;

        setScore((prev) => prev + 1);
        setStreak(nextStreak);
        setBestStreak((prev) => Math.max(prev, nextStreak));
        setPoints((prev) => prev + earned);
      } else {
        setStreak(0);
      }

      setAnswersLog((prev) => [
        ...prev,
        {
          id: question.id,
          question: question.question,
          selectedText: option.text,
          correctText: question.options.find((o) => o.isCorrect)?.text || "",
          isCorrect,
          explanation: question.explanation,
          earned,
        },
      ]);
    },
    [eliminatedLabels, hasAnswered, paceSeconds, question, streak],
  );

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedLabel(null);
      setEliminatedLabels([]);
      setShowHint(false);
    } else {
      setQuizComplete(true);
      setStats((prev) => {
        const existing = prev[activeTrack] || { bestScore: 0, bestPoints: 0 };
        const updated = {
          ...prev,
          [activeTrack]: {
            bestScore: Math.max(existing.bestScore, score),
            bestPoints: Math.max(existing.bestPoints, points),
            totalQuestions: questions.length,
          },
        };
        writeStorage(QUIZ_STATS_STORAGE_KEY, updated);
        return updated;
      });
    }
  }, [activeTrack, currentIndex, points, questions.length, score]);

  const useFiftyFifty = useCallback(() => {
    if (!question || hasAnswered || lifeline5050Left <= 0 || eliminatedLabels.length > 0) return;
    const wrongLabels = question.options.filter((o) => !o.isCorrect).map((o) => o.label);
    const shuffled = [...wrongLabels].sort(() => Math.random() - 0.5).slice(0, 2);
    setEliminatedLabels(shuffled);
    setLifeline5050Left((prev) => prev - 1);
  }, [eliminatedLabels.length, hasAnswered, lifeline5050Left, question]);

  const revealHint = useCallback(() => {
    if (hasAnswered || showHint || hintsLeft <= 0) return;
    setShowHint(true);
    setHintsLeft((prev) => prev - 1);
  }, [hasAnswered, hintsLeft, showHint]);

  useEffect(() => {
    if (!activeTrack || quizComplete || !question) return undefined;

    const onKeyDown = (event) => {
      if (document.querySelector("[role='dialog'][data-state='open']")) return;
      const key = event.key.toLowerCase();

      if (key === "enter" && hasAnswered) {
        event.preventDefault();
        handleNext();
        return;
      }
      if (key === "h" && !hasAnswered) {
        revealHint();
        return;
      }

      const keyMap = { 1: "A", 2: "B", 3: "C", 4: "D", a: "A", b: "B", c: "C", d: "D" };
      const label = keyMap[key];
      if (label && !hasAnswered) {
        const opt = question.options.find((o) => o.label === label);
        if (opt) handleSelect(opt);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTrack, handleNext, handleSelect, hasAnswered, question, quizComplete, revealHint]);

  const trackMeta = QUIZ_TRACKS.find((t) => t.id === activeTrack);
  const progress =
    questions.length > 0 ? ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100 : 0;
  const accuracy = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const rankTitle = getRankTitle(accuracy);

  return (
    <GamePageShell
      title="Is It React? Challenge Arena | RJRYT Playground"
      description="Multi-track React, Hooks, and MERN architecture quiz with code snippets, streak multipliers, lifelines, and answer review."
      eyebrow="Frontend & MERN arena"
      heading="Is It React? Challenge"
      subtitle="Pick a track, read real code snippets, use lifelines strategically, and build a streak multiplier."
      maxWidthClass="max-w-3xl"
    >
      {/* Track Selection Screen */}
      {!activeTrack ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {QUIZ_TRACKS.map((track) => {
            const Icon = track.icon;
            const saved = stats[track.id];
            const count = buildQuestionsForTrack(track.id).length;

            return (
              <button
                key={track.id}
                type="button"
                onClick={() => startTrack(track.id)}
                className="group flex flex-col justify-between rounded-[1.6rem] border border-border bg-card/60 p-6 text-left backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/45 hover:bg-card/85"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary transition-transform group-hover:scale-105">
                      <Icon size={21} />
                    </span>
                    <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 font-mono text-[0.68rem] font-semibold text-muted-foreground">
                      {track.badge} · {count}Q
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-foreground transition-colors group-hover:text-primary">
                    {track.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {track.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4 text-xs">
                  <span className="font-mono text-muted-foreground">
                    {saved
                      ? `Best: ${saved.bestScore}/${saved.totalQuestions} (${saved.bestPoints} pts)`
                      : "Not attempted yet"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    Start
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : !quizComplete ? (
        <>
          {/* Live Score & Streak HUD */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 text-xs font-semibold">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-primary backdrop-blur">
                <Code2 size={13} />
                {trackMeta?.title} · {currentIndex + 1}/{questions.length}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 font-mono tabular-nums text-foreground backdrop-blur">
                <Trophy size={13} className="text-accent" />
                {points} pts
              </span>
              {streak > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 font-mono tabular-nums text-accent">
                  <Flame size={13} />
                  {streak}x streak
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTrack(null)}
              className="rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              Change track
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: reduceMotion ? 0 : 0.3 }}
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.article
              key={question.id}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              className="rounded-[1.75rem] border border-border bg-card/60 p-6 shadow-2xl shadow-black/5 backdrop-blur-xl sm:p-8"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  {hasAnswered
                    ? "Question reviewed"
                    : paceSeconds > 0
                      ? `Speed bonus window: ${paceSeconds}s`
                      : "Take your time — no timeout"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={useFiftyFifty}
                    disabled={hasAnswered || lifeline5050Left <= 0 || eliminatedLabels.length > 0}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-2.5 py-1 font-mono text-[0.68rem] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40"
                    title="Eliminate two wrong options"
                  >
                    <Wand2 size={11} />
                    50/50 ({lifeline5050Left})
                  </button>
                  <button
                    type="button"
                    onClick={revealHint}
                    disabled={hasAnswered || showHint || hintsLeft <= 0}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background/60 px-2.5 py-1 font-mono text-[0.68rem] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40"
                  >
                    <HelpCircle size={11} />
                    Hint ({hintsLeft})
                  </button>
                </div>
              </div>

              <h2 className="mb-5 text-xl font-bold leading-snug text-foreground sm:text-2xl">
                {question.question}
              </h2>

              {question.code && (
                <pre className="mb-6 overflow-x-auto rounded-2xl border border-border bg-background/80 p-4 font-mono text-xs leading-relaxed text-foreground sm:text-[0.82rem]">
                  <code>{question.code}</code>
                </pre>
              )}

              <div className="space-y-3">
                {question.options.map((option) => {
                  const isSelected = selectedLabel === option.label;
                  const isEliminated = eliminatedLabels.includes(option.label);
                  const isCorrect = option.isCorrect;

                  let stateClasses =
                    "border-border bg-background/55 text-foreground hover:border-primary/45 hover:bg-primary/10";
                  if (isEliminated) {
                    stateClasses =
                      "border-border/40 bg-background/20 text-muted-foreground line-through opacity-35";
                  } else if (hasAnswered) {
                    if (isCorrect) {
                      stateClasses =
                        "border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
                    } else if (isSelected) {
                      stateClasses = "border-destructive/60 bg-destructive/10 text-destructive";
                    } else {
                      stateClasses =
                        "border-border/60 bg-background/30 text-muted-foreground opacity-65";
                    }
                  }

                  return (
                    <button
                      key={option.label}
                      type="button"
                      onClick={() => handleSelect(option)}
                      disabled={hasAnswered || isEliminated}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition-all disabled:cursor-default sm:px-5 sm:text-base ${stateClasses}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-current/20 font-mono text-xs font-bold">
                          {option.label}
                        </span>
                        <span>{option.text}</span>
                      </span>
                      {hasAnswered && isCorrect && (
                        <CheckCircle2 size={18} className="shrink-0 text-emerald-500" />
                      )}
                      {hasAnswered && isSelected && !isCorrect && (
                        <XCircle size={18} className="shrink-0 text-destructive" />
                      )}
                    </button>
                  );
                })}
              </div>

              {showHint && !hasAnswered && (
                <p className="mt-4 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-xs leading-relaxed text-foreground sm:text-sm">
                  <strong className="text-primary">Hint:</strong> {question.hint}
                </p>
              )}

              {hasAnswered && (
                <div className="mt-5 rounded-xl border border-border bg-background/55 p-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  <span className="font-semibold text-foreground">Explanation: </span>
                  {question.explanation}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  Keys:{" "}
                  <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">1</kbd>–
                  <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">4</kbd>{" "}
                  answer ·{" "}
                  <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">H</kbd> hint
                </span>

                {hasAnswered && (
                  <Button
                    type="button"
                    onClick={handleNext}
                    className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15"
                  >
                    {currentIndex === questions.length - 1 ? "See Results" : "Next Question"}
                    <ArrowRight size={16} />
                  </Button>
                )}
              </div>
            </motion.article>
          </AnimatePresence>
        </>
      ) : (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-5"
        >
          <div className="rounded-[1.75rem] border border-border bg-card/60 p-7 text-center shadow-2xl shadow-black/5 backdrop-blur-xl sm:p-10">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20">
              <Award size={26} />
            </div>

            <p className="text-xs font-semibold uppercase tracking-[.22em] text-primary">
              {trackMeta?.title} Complete
            </p>
            <h2 className="mt-2 font-mono text-4xl font-black tabular-nums text-foreground">
              {score}/{questions.length}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Earned <strong className="font-mono text-foreground">{points}</strong> points with a{" "}
              <strong className="font-mono text-foreground">{bestStreak}x</strong> best streak.
            </p>

            <div className="mx-auto my-6 grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-background/50 p-3.5">
                <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  Accuracy
                </div>
                <div className="mt-1 font-mono text-xl font-black text-foreground">{accuracy}%</div>
              </div>
              <div className="rounded-xl border border-border bg-background/50 p-3.5">
                <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  Best Streak
                </div>
                <div className="mt-1 font-mono text-xl font-black text-accent">{bestStreak}x</div>
              </div>
              <div className="rounded-xl border border-border bg-background/50 p-3.5">
                <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                  Points
                </div>
                <div className="mt-1 font-mono text-xl font-black text-primary">{points}</div>
              </div>
            </div>

            <div className="mb-7 rounded-2xl border border-primary/25 bg-primary/10 p-5">
              <p className="inline-flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-[.2em] text-primary">
                <Sparkles size={12} />
                Rank Awarded
              </p>
              <p className="mt-1 text-lg font-bold text-foreground sm:text-xl">{rankTitle}</p>
            </div>

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                type="button"
                onClick={() => startTrack(activeTrack)}
                className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15"
              >
                <RefreshCw size={16} />
                Replay Track
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveTrack(null)}
                className="border-border bg-background/60"
              >
                All Tracks
              </Button>
              <Button asChild variant="outline" className="border-border bg-background/60">
                <Link to="/games/debug-adventure">Try Debug Adventure</Link>
              </Button>
            </div>
          </div>

          {/* Expandable Answer Review */}
          <div className="rounded-2xl border border-border bg-card/55 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setShowReview((prev) => !prev)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>Answer Breakdown ({answersLog.length} questions)</span>
              {showReview ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
            {showReview && (
              <div className="divide-y divide-border/70 border-t border-border/80 px-5 py-2">
                {answersLog.map((item, idx) => (
                  <div key={item.id} className="py-4 text-left">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold text-foreground">
                        {idx + 1}. {item.question}
                      </p>
                      {item.isCorrect ? (
                        <span className="shrink-0 font-mono text-xs font-bold text-emerald-500">
                          +{item.earned}
                        </span>
                      ) : (
                        <span className="shrink-0 font-mono text-xs font-bold text-destructive">
                          Missed
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Your answer:{" "}
                      <span className={item.isCorrect ? "text-emerald-500" : "text-destructive"}>
                        {item.selectedText}
                      </span>
                      {!item.isCorrect && (
                        <>
                          {" · "}Correct:{" "}
                          <span className="text-emerald-500">{item.correctText}</span>
                        </>
                      )}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground/90">{item.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </GamePageShell>
  );
};

export default ReactQuiz;
