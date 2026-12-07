import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2, Gamepad2, GitBranch, Sparkles, Terminal, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { readStorage } from "@/components/games/GamePageShell";
import { DEBUG_ENDINGS_STORAGE_KEY, ENDINGS_META } from "@/components/games/DebugAdventure";
import { QUIZ_STATS_STORAGE_KEY, QUIZ_TRACKS } from "@/components/games/ReactQuiz";

const Games = () => {
  const reduceMotion = useReducedMotion();
  const [endingsCount, setEndingsCount] = useState(0);
  const [quizSummary, setQuizSummary] = useState({ tracksPlayed: 0, topPoints: 0 });

  useEffect(() => {
    const savedEndings = readStorage(DEBUG_ENDINGS_STORAGE_KEY, []);
    if (Array.isArray(savedEndings)) {
      setEndingsCount(savedEndings.length);
    }

    const savedQuiz = readStorage(QUIZ_STATS_STORAGE_KEY, {});
    if (savedQuiz && typeof savedQuiz === "object") {
      const entries = Object.values(savedQuiz);
      const topPoints = entries.reduce((max, item) => Math.max(max, item?.bestPoints || 0), 0);
      setQuizSummary({ tracksPlayed: entries.length, topPoints });
    }
  }, []);

  const games = [
    {
      title: "3:00 AM Debug Adventure",
      tag: "Incident Simulator",
      description:
        "Triage a failing production API using live log streams, stack traces, and feature flags. Manage system health, 5xx error rates, and incident time across 8 branching endings.",
      to: "/games/debug-adventure",
      icon: Terminal,
      stat: `${endingsCount}/${ENDINGS_META.length} endings unlocked`,
      highlights: ["Live Log & Code Clues", "Telemetry HUD", "8 Ranked Endings (S–F)"],
    },
    {
      title: "Is It React? Challenge",
      tag: "Trivia Arena",
      description:
        "Test your React, Hooks, and MERN architecture instincts across four tracks. Read real code snippets, spend 50/50 & Hint lifelines, and build streak multipliers.",
      to: "/games/react-quiz",
      icon: Code2,
      stat:
        quizSummary.tracksPlayed > 0
          ? `${quizSummary.tracksPlayed}/${QUIZ_TRACKS.length} tracks · ${quizSummary.topPoints} best pts`
          : `${QUIZ_TRACKS.length} tracks ready`,
      highlights: ["4 Tracks + Boss Rush", "Code Snippets", "50/50 Lifelines & Review"],
    },
  ];

  return (
    <>
      <Helmet>
        <title>Interactive Games | RJRYT Playground</title>
        <meta
          name="description"
          content="Play developer-themed interactive games on RJRYT's portfolio: 3:00 AM Debug Adventure and Is It React? Challenge Arena."
        />
        <meta name="robots" content="noindex, follow" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navigation />

        <main className="relative overflow-hidden pt-28 pb-24">
          <div
            className="portfolio-grid pointer-events-none absolute inset-0 opacity-45"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_15%,_hsl(var(--primary)/.12),_transparent_40%),radial-gradient(ellipse_at_85%_80%,_hsl(var(--accent)/.08),_transparent_40%)]"
            aria-hidden="true"
          />

          <div className="container relative z-10 mx-auto px-4">
            <div className="mx-auto max-w-5xl">
              <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[.25em] text-primary">
                    Interactive playground
                  </p>
                  <h1 className="text-4xl font-black tracking-tight text-foreground md:text-5xl">
                    Developer mini-games
                  </h1>
                  <p className="mt-4 max-w-2xl text-muted-foreground">
                    Two detailed, developer-themed experiences built directly into the portfolio —
                    no external installs, progress saved locally in your browser.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3.5 py-1.5 font-mono text-xs text-muted-foreground backdrop-blur">
                    <GitBranch size={13} className="text-primary" />
                    {endingsCount}/{ENDINGS_META.length} Endings
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3.5 py-1.5 font-mono text-xs text-muted-foreground backdrop-blur">
                    <Trophy size={13} className="text-accent" />
                    {quizSummary.topPoints} Top Quiz Pts
                  </span>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {games.map((game, index) => {
                  const Icon = game.icon;
                  return (
                    <motion.article
                      key={game.to}
                      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.35, delay: index * 0.08 }}
                      className="group flex flex-col justify-between rounded-[1.75rem] border border-border bg-card/60 p-7 shadow-xl shadow-black/5 backdrop-blur-xl transition-all hover:border-primary/45 sm:p-8"
                    >
                      <div>
                        <div className="mb-6 flex items-center justify-between gap-3">
                          <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20">
                            <Icon size={22} />
                          </span>
                          <span className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-semibold text-muted-foreground">
                            {game.tag}
                          </span>
                        </div>

                        <h2 className="text-2xl font-bold text-foreground transition-colors group-hover:text-primary">
                          {game.title}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                          {game.description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-2">
                          {game.highlights.map((item) => (
                            <span
                              key={item}
                              className="rounded-lg border border-border bg-background/55 px-2.5 py-1 text-xs font-medium text-muted-foreground"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-8 flex items-center justify-between gap-4 border-t border-border/75 pt-5">
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                          <Sparkles size={13} className="text-primary" />
                          {game.stat}
                        </span>

                        <Link
                          to={game.to}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-lg shadow-primary/15 transition-transform group-hover:-translate-y-0.5"
                        >
                          <Gamepad2 size={14} />
                          Play Now
                          <ArrowUpRight size={14} />
                        </Link>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </div>
        </main>

        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
};

export default Games;
