import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2, Gamepad2, Terminal } from "lucide-react";
import { Link } from "react-router-dom";
import { readStorage } from "@/components/games/GamePageShell";
import { DEBUG_ENDINGS_STORAGE_KEY, ENDINGS_META } from "@/components/games/DebugAdventure";
import { QUIZ_STATS_STORAGE_KEY, QUIZ_TRACKS } from "@/components/games/ReactQuiz";

const GamesPreviewSection = () => {
  const reduceMotion = useReducedMotion();
  const [endingsCount, setEndingsCount] = useState(0);
  const [tracksPlayed, setTracksPlayed] = useState(0);

  useEffect(() => {
    const savedEndings = readStorage(DEBUG_ENDINGS_STORAGE_KEY, []);
    if (Array.isArray(savedEndings)) setEndingsCount(savedEndings.length);

    const savedQuiz = readStorage(QUIZ_STATS_STORAGE_KEY, {});
    if (savedQuiz && typeof savedQuiz === "object") {
      setTracksPlayed(Object.keys(savedQuiz).length);
    }
  }, []);

  const cards = [
    {
      title: "3:00 AM Debug Adventure",
      tag: "Incident Simulator",
      description:
        "Inspect live production logs, fix failing code paths, and balance system health across 8 branching endings.",
      to: "/games/debug-adventure",
      icon: Terminal,
      meta: `${endingsCount}/${ENDINGS_META.length} endings unlocked`,
    },
    {
      title: "Is It React? Challenge",
      tag: "Frontend & MERN Quiz",
      description:
        "Four developer tracks with real code snippets, 50/50 lifelines, hints, and streak multipliers.",
      to: "/games/react-quiz",
      icon: Code2,
      meta: `${tracksPlayed}/${QUIZ_TRACKS.length} tracks completed`,
    },
  ];

  return (
    <section
      id="playground"
      className="relative overflow-hidden py-24"
      aria-labelledby="home-playground-title"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_20%,_hsl(var(--primary)/.09),_transparent_38%),radial-gradient(ellipse_at_15%_85%,_hsl(var(--accent)/.07),_transparent_38%)]"
        aria-hidden="true"
      />
      <div className="container relative z-10 mx-auto px-4">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reduceMotion ? 0 : 0.5 }}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.25em] text-primary">
              Interactive corner
            </p>
            <h2
              id="home-playground-title"
              className="text-4xl font-black tracking-tight text-foreground md:text-5xl"
            >
              Take a quick dev break
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Explore two developer-themed interactive challenges built with the same stack as the
              portfolio.
            </p>
          </motion.div>

          <Link
            to="/games"
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <Gamepad2 size={17} className="text-primary" />
            Open playground <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {cards.map(({ title, tag, description, to, icon: Icon, meta }, index) => (
            <motion.article
              key={to}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: reduceMotion ? 0 : 0.45, delay: index * 0.08 }}
              className="group rounded-[1.6rem] border border-border bg-card/55 p-6 backdrop-blur-xl transition-all hover:border-primary/40 hover:bg-card/80 sm:p-7"
            >
              <Link to={to} className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 text-primary transition-transform group-hover:scale-105">
                      <Icon size={21} />
                    </span>
                    <span className="rounded-full border border-border bg-background/60 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
                      {tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-foreground transition-colors group-hover:text-primary">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-border/70 pt-4 text-xs">
                  <span className="font-mono text-muted-foreground">{meta}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors group-hover:text-primary">
                    Play now
                    <ArrowUpRight
                      size={15}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GamesPreviewSection;
