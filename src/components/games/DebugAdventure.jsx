import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Gamepad2,
  GitBranch,
  Lock,
  RotateCcw,
  ShieldCheck,
  Terminal,
  Undo2,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import GamePageShell, { readStorage, writeStorage } from "./GamePageShell";

export const DEBUG_ENDINGS_STORAGE_KEY = "rjryt:debug-adventure-endings";

export const ENDINGS_META = [
  {
    id: "ending-incident-commander",
    rank: "S",
    title: "Surgical Incident Commander",
    hint: "Inspect logs, trace the pool leak, patch cleanly, and communicate.",
  },
  {
    id: "ending-canary-hero",
    rank: "A",
    title: "The Canary Hero",
    hint: "Fix the root cause via canary rollout without skipping verification.",
  },
  {
    id: "ending-dns-haiku",
    rank: "A",
    title: "Haiku of DNS",
    hint: "Investigate Slack & TLS/DNS certificates when webhooks flake.",
  },
  {
    id: "ending-feature-flag",
    rank: "B",
    title: "Feature Flag Savior",
    hint: "Recover from a schema mismatch after a risky rollback.",
  },
  {
    id: "ending-scale-bandaid",
    rank: "B",
    title: "Scale-Out Band-Aid",
    hint: "Contain a retry storm by throttling and scaling pods.",
  },
  {
    id: "ending-friday-energy",
    rank: "C",
    title: "Force-Pushed to Main",
    hint: "Skip reviews and force-push directly to main during panic.",
  },
  {
    id: "ending-works-on-machine",
    rank: "F",
    title: "It Works On My Machine",
    hint: "Silence symptoms with an absurd database connection limit.",
  },
  {
    id: "ending-rewrite-rust",
    rank: "F",
    title: "The 6-Month Rust Rewrite",
    hint: "Decide to rewrite the backend mid-outage.",
  },
];

const SCENES = {
  start: {
    step: "01",
    phase: "Triage",
    title: "3:00 AM — PagerDuty Goes Red",
    body: "Your phone buzzes violently. Checkout is failing with 502/500 errors, p95 latency jumped from 140ms to 11.4s, and support tickets are piling up. Monitoring shows two recent events around midnight.",
    snippetLabel: "alert-stream.log",
    snippet: `[02:58:12] ERROR checkout-api: timeout waiting for pool connection (active=50/50, waiting=184)
[02:59:01] WARN  webhook-worker: TLS handshake failed on internal-auth.svc.local
[02:59:44] INFO  deploy-bot: release v2.18.4 rolled out 3 hours ago`,
    choices: [
      {
        label: "Pull recent deploy diff & inspect container logs first",
        next: "inspect-diff",
        minutes: 4,
        stabilityDelta: 10,
        errorDelta: -4,
        log: "Fetched release v2.18.4 diff and tailed checkout-api logs.",
      },
      {
        label: "Immediately roll back v2.18.4 to v2.18.3 in CI",
        next: "blind-rollback",
        minutes: 6,
        stabilityDelta: -10,
        errorDelta: 14,
        log: "Triggered blind rollback to v2.18.3 without checking DB migrations.",
      },
      {
        label: "Open #engineering on Slack & inspect the TLS/webhook warnings",
        next: "check-slack",
        minutes: 5,
        stabilityDelta: 5,
        errorDelta: 0,
        log: "Checked #engineering deploy thread and internal TLS alerts.",
      },
    ],
  },

  "inspect-diff": {
    step: "02",
    phase: "Root Cause",
    title: "A Suspicious Retry Loop in Checkout",
    body: "Looking at commit 8f31c9a in v2.18.4, you spot a database transaction helper inside the payment retry path. Every failed Stripe webhook leaves a Postgres client checked out forever.",
    snippetLabel: "src/services/payment.ts (diff)",
    snippet: `async function processOrder(payload) {
  const client = await pool.connect();
  if (!payload.verified) {
    throw new RetryableError("Awaiting signature"); // <- early throw!
  }
  await client.query("COMMIT");
  client.release();
}`,
    choices: [
      {
        label: "Move client.release() into a `finally` block and open a canary hotfix",
        next: "canary-check",
        minutes: 7,
        stabilityDelta: 25,
        errorDelta: -24,
        log: "Wrapped pool checkout in try/finally and deployed to 10% canary.",
      },
      {
        label: "Just bump Postgres `max_connections` from 50 to 9999 and restart",
        next: "ending-works-on-machine",
        minutes: 3,
        stabilityDelta: -25,
        errorDelta: 30,
        log: "Increased max_connections=9999 and restarted DB cluster.",
      },
    ],
  },

  "canary-check": {
    step: "03",
    phase: "Verification",
    title: "Canary Healthy — Wait, Webhook Traffic Is Spiking",
    body: "Your `finally` patch fixed the leak on the canary pod—active pool connections dropped from 50/50 to 4/50! However, thousands of queued client retries from the outage are now hitting checkout at once.",
    snippetLabel: "metrics-canary.txt",
    snippet: `canary-pod-1  pool_waiting=0   5xx_rate=0.2%
prod-pods     req_per_sec=4,820 (normal: 380/s) — retry storm detected!`,
    choices: [
      {
        label: "Promote hotfix + enable jittered backoff & update public status page",
        next: "ending-incident-commander",
        minutes: 6,
        stabilityDelta: 30,
        errorDelta: -18,
        log: "Promoted hotfix, enabled jittered retry limiter, published status update.",
      },
      {
        label: "Promote hotfix immediately and monitor silently until sunrise",
        next: "ending-canary-hero",
        minutes: 4,
        stabilityDelta: 22,
        errorDelta: -16,
        log: "Promoted hotfix to 100% production; skipped status banner.",
      },
    ],
  },

  "blind-rollback": {
    step: "02",
    phase: "Complication",
    title: "Schema Migration Mismatch!",
    body: "The rollback to v2.18.3 finished, but now even healthy endpoints are crashing. Turns out v2.18.4 included a forward migration renaming `stripe_ref` to `payment_intent_id`.",
    snippetLabel: "prod-v2.18.3.log",
    snippet: `PostgreSQLError: column "stripe_ref" does not exist
  at CheckoutRepo.findByRef (checkout.repo.js:44:12)`,
    choices: [
      {
        label: "Re-deploy v2.18.4 & flip the `new_checkout_flow` feature flag OFF",
        next: "flag-stabilize",
        minutes: 8,
        stabilityDelta: 25,
        errorDelta: -18,
        log: "Restored v2.18.4 schema parity and toggled feature flag off.",
      },
      {
        label: "Force-push a quick `git revert` commit straight onto `main`",
        next: "ending-friday-energy",
        minutes: 5,
        stabilityDelta: 10,
        errorDelta: -10,
        log: "Executed `git push --force origin main` bypassing CI checks.",
      },
    ],
  },

  "flag-stabilize": {
    step: "03",
    phase: "Recovery",
    title: "Schema Restored, Legacy Flow Active",
    body: "Flipping `new_checkout_flow=false` bypassed the buggy retry loop while keeping the database schema intact. Error rates are falling fast, though a small backlog of failed orders needs replay.",
    snippetLabel: "feature-flags.json",
    snippet: `{
  "new_checkout_flow": false,
  "dead_letter_replay": "queued (312 orders)"
}`,
    choices: [
      {
        label: "Drain the dead-letter queue at a safe rate & schedule a proper fix",
        next: "ending-feature-flag",
        minutes: 7,
        stabilityDelta: 25,
        errorDelta: -20,
        log: "Throttled DLQ replay to 20 orders/sec; documented follow-up ticket.",
      },
      {
        label: "Declare Node cursed and start rewriting checkout in Rust",
        next: "ending-rewrite-rust",
        minutes: 15,
        stabilityDelta: -20,
        errorDelta: 15,
        log: "Ran `cargo init checkout-rs` at 03:26 AM.",
      },
    ],
  },

  "check-slack": {
    step: "02",
    phase: "Investigation",
    title: "The Midnight Mystery",
    body: "You ask 'Who deployed at midnight?' in #engineering. Git blame quietly prints your own name from a late-night PR. Meanwhile, internal TLS errors are multiplying across microservices.",
    snippetLabel: "openssl-check.sh",
    snippet: `$ echo | openssl s_client -connect internal-auth.svc.local:443
Verify return code: 10 (certificate has expired)
NotAfter: Yesterday 23:59:59 UTC`,
    choices: [
      {
        label: "Rotate the expired internal mTLS cert & reload ingress",
        next: "dns-cert-fix",
        minutes: 7,
        stabilityDelta: 30,
        errorDelta: -20,
        log: "Issued fresh internal cert and gracefully reloaded ingress.",
      },
      {
        label: "Ignore the cert warning and auto-scale API pods from 4 to 24",
        next: "thundering-herd",
        minutes: 6,
        stabilityDelta: 5,
        errorDelta: -5,
        log: "Scaled API deployment to 24 replicas; traffic surged to DB.",
      },
    ],
  },

  "dns-cert-fix": {
    step: "03",
    phase: "Hardening",
    title: "It Actually Was DNS / TLS",
    body: "Rotating the cert restored service-to-service auth immediately. Latency is back under 180ms. Before closing your laptop, you notice cert-manager's renewal webhook had been pointed at a stale DNS record.",
    snippetLabel: "cert-manager-events.log",
    snippet: `Warning  RenewFailed  DNS-01 challenge failed: NXDOMAIN _acme-challenge.internal.svc`,
    choices: [
      {
        label: "Fix the ACME DNS record, add 14-day expiry alerts, and close incident",
        next: "ending-dns-haiku",
        minutes: 5,
        stabilityDelta: 25,
        errorDelta: -18,
        log: "Fixed ACME DNS challenge record and added Prometheus expiry alert.",
      },
      {
        label: "Blame the cloud provider and rewrite the auth proxy in Rust",
        next: "ending-rewrite-rust",
        minutes: 15,
        stabilityDelta: -15,
        errorDelta: 12,
        log: "Opened a new Rust workspace while ignoring the ACME DNS record.",
      },
    ],
  },

  "thundering-herd": {
    step: "03",
    phase: "Containment",
    title: "24 Pods Hammering One Database",
    body: "More API pods absorbed HTTP timeouts, but now all 24 replicas are retrying failed auth handshakes against the primary database. CPU is pinned at 98%.",
    snippetLabel: "cluster-top.txt",
    snippet: `db-primary   cpu=98%   connections=480/500
api-pods     24/24 running   retry_storms=active`,
    choices: [
      {
        label: "Enable API rate limiting & circuit-breaker fallback while fixing cert",
        next: "ending-scale-bandaid",
        minutes: 9,
        stabilityDelta: 25,
        errorDelta: -22,
        log: "Enabled circuit breaker + rate limit; rotated cert to stabilize cluster.",
      },
      {
        label: "Push a desperate hotfix bypassing auth validation straight to main",
        next: "ending-friday-energy",
        minutes: 5,
        stabilityDelta: -10,
        errorDelta: 5,
        log: "Force-pushed auth bypass to main; security team paged.",
      },
    ],
  },

  "ending-incident-commander": {
    rank: "S",
    title: "Surgical Incident Commander",
    badge: "Rank S · Textbook Recovery",
    tone: "text-emerald-600 dark:text-emerald-400",
    icon: ShieldCheck,
    body: "You isolated the unclosed DB connection in `finally`, verified the fix on canary, absorbed the retry storm with jittered backoff, and kept users informed on the status page. Your postmortem becomes the team gold standard.",
  },
  "ending-canary-hero": {
    rank: "A",
    title: "The Canary Hero",
    badge: "Rank A · Clean Root-Cause Fix",
    tone: "text-primary",
    icon: CheckCircle2,
    body: "Checkout stabilized in under 20 minutes with zero data loss. A few support tickets lingered because the status page stayed quiet, but your engineering instincts saved the morning.",
  },
  "ending-dns-haiku": {
    rank: "A",
    title: "Haiku of DNS",
    badge: "Rank A · Cert & DNS Restored",
    tone: "text-primary",
    icon: CheckCircle2,
    body: "You caught the expired internal certificate, repaired the stale ACME DNS record, and added 14-day alerts. You pin the classic haiku in #engineering: 'It is not DNS / There is no way it's DNS / It was DNS.'",
  },
  "ending-feature-flag": {
    rank: "B",
    title: "Feature Flag Savior",
    badge: "Rank B · Smart Recovery",
    tone: "text-emerald-600 dark:text-emerald-400",
    icon: GitBranch,
    body: "After hitting the migration rollback trap, you recovered cleanly using the feature flag and safely drained the dead-letter queue. A solid save under real pressure.",
  },
  "ending-scale-bandaid": {
    rank: "B",
    title: "Scale-Out Band-Aid",
    badge: "Rank B · Survived With Scars",
    tone: "text-amber-600 dark:text-amber-400",
    icon: Activity,
    body: "Circuit breakers and throttling kept the database alive long enough to fix the underlying cert issue. Production survived, though next month's cloud bill will raise an eyebrow.",
  },
  "ending-friday-energy": {
    rank: "C",
    title: "Force-Pushed to Main",
    badge: "Rank C · Chaos Containment",
    tone: "text-amber-600 dark:text-amber-400",
    icon: Flame,
    body: "Your force-push got the site limping again, but overwrote two teammates' hotfixes and broke staging. The next morning starts with an urgent branch-protection meeting.",
  },
  "ending-works-on-machine": {
    rank: "F",
    title: "It Works On My Machine",
    badge: "Rank F · Famous Last Words",
    tone: "text-destructive",
    icon: AlertTriangle,
    body: "Setting `max_connections=9999` hid the leak for 19 minutes until Postgres ran out of RAM and crashed completely. You wake up at 6:00 AM to 47 unread alerts.",
  },
  "ending-rewrite-rust": {
    rank: "F",
    title: "The 6-Month Rust Rewrite",
    badge: "Rank F · Scope Creep Mid-Outage",
    tone: "text-accent",
    icon: Zap,
    body: "Six months later your new Rust binary compiles cleanly with zero warnings and sub-millisecond latency. Unfortunately, the rest of the team patched production back in March.",
  },
};

function formatIncidentClock(minutesElapsed) {
  const total = 3 * 60 + minutesElapsed;
  const hrs = String(Math.floor(total / 60) % 24).padStart(2, "0");
  const mins = String(total % 60).padStart(2, "0");
  return `${hrs}:${mins} AM`;
}

const INITIAL_RUN = {
  sceneId: "start",
  stability: 35,
  errorRate: 48,
  minutes: 0,
  logs: ["[03:00] PagerDuty alert triggered: checkout-api 5xx > 45%"],
};

const DebugAdventure = () => {
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(INITIAL_RUN);
  const [undoStack, setUndoStack] = useState([]);
  const [showLogs, setShowLogs] = useState(false);
  const [discovered, setDiscovered] = useState([]);

  useEffect(() => {
    const saved = readStorage(DEBUG_ENDINGS_STORAGE_KEY, []);
    if (Array.isArray(saved)) setDiscovered(saved);
  }, []);

  const scene = SCENES[run.sceneId];
  const isEnding = !scene.choices;

  const choose = useCallback(
    (choice) => {
      setUndoStack((prev) => [...prev, run]);

      const nextStability = Math.max(0, Math.min(100, run.stability + choice.stabilityDelta));
      const nextError = Math.max(0, Math.min(99, run.errorRate + choice.errorDelta));
      const nextMinutes = run.minutes + choice.minutes;
      const clockLabel = formatIncidentClock(nextMinutes).replace(" AM", "");

      setRun({
        sceneId: choice.next,
        stability: nextStability,
        errorRate: nextError,
        minutes: nextMinutes,
        logs: [...run.logs, `[${clockLabel}] ${choice.log}`],
      });

      if (choice.next.startsWith("ending-")) {
        setDiscovered((prev) => {
          if (prev.includes(choice.next)) return prev;
          const updated = [...prev, choice.next];
          writeStorage(DEBUG_ENDINGS_STORAGE_KEY, updated);
          return updated;
        });
      }
    },
    [run],
  );

  const stepBack = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const previousRun = prev[prev.length - 1];
      setRun(previousRun);
      return prev.slice(0, -1);
    });
  }, []);

  const restart = useCallback(() => {
    setRun(INITIAL_RUN);
    setUndoStack([]);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (document.querySelector("[role='dialog'][data-state='open']")) return;
      const key = event.key.toLowerCase();
      if (key === "l") {
        setShowLogs((prev) => !prev);
        return;
      }
      if (key === "r" && isEnding) {
        restart();
        return;
      }
      if (!isEnding && (key === "1" || key === "2" || key === "3")) {
        const option = scene.choices?.[Number(key) - 1];
        if (option) choose(option);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [choose, isEnding, restart, scene.choices]);

  const EndingIcon = scene.icon || Terminal;
  const stabilityTone =
    run.stability >= 70
      ? "text-emerald-600 dark:text-emerald-400"
      : run.stability >= 40
        ? "text-amber-600 dark:text-amber-400"
        : "text-destructive";

  return (
    <GamePageShell
      title="3:00 AM Debug Adventure | RJRYT Playground"
      description="Interactive production incident simulator with live logs, stack traces, telemetry, and 8 branching endings."
      eyebrow="Incident simulator"
      heading="3:00 AM Debug Adventure"
      subtitle="Read the logs, trace the culprit, and make real engineering trade-offs under pressure. Eight endings await across multiple outage paths."
      maxWidthClass="max-w-4xl"
    >
      {/* Live Telemetry HUD */}
      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card/60 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
            <Clock size={12} className="text-primary" />
            Incident Time
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
            {formatIncidentClock(run.minutes)}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card/60 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
            <Activity size={12} className="text-primary" />
            System Health
          </div>
          <div className={`mt-1 font-mono text-lg font-bold tabular-nums ${stabilityTone}`}>
            {run.stability}%
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card/60 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
            <AlertTriangle size={12} className="text-accent" />
            5xx Error Rate
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
            {run.errorRate}%
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card/60 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-1.5 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
            <Gamepad2 size={12} className="text-primary" />
            Endings
          </div>
          <div className="mt-1 font-mono text-lg font-bold tabular-nums text-foreground">
            {discovered.length}/{ENDINGS_META.length}
          </div>
        </div>
      </div>

      {/* Main Story Console */}
      <AnimatePresence mode="wait">
        <motion.article
          key={run.sceneId}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
          className="rounded-[1.75rem] border border-border bg-card/60 p-6 shadow-2xl shadow-black/5 backdrop-blur-xl sm:p-9"
        >
          {!isEnding ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-mono text-xs font-bold text-primary">
                    LOG {scene.step}
                  </span>
                  <span className="rounded-full border border-border bg-background/60 px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    {scene.phase}
                  </span>
                </div>

                {undoStack.length > 0 && (
                  <button
                    type="button"
                    onClick={stepBack}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    <Undo2 size={12} />
                    Step back
                  </button>
                )}
              </div>

              <h2 className="text-xl font-bold text-foreground sm:text-2xl">{scene.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {scene.body}
              </p>

              {scene.snippet && (
                <div className="my-6 overflow-hidden rounded-2xl border border-border bg-background/80">
                  <div className="flex items-center justify-between border-b border-border/80 bg-secondary/40 px-4 py-2">
                    <span className="inline-flex items-center gap-2 font-mono text-[0.7rem] font-semibold text-muted-foreground">
                      <Terminal size={12} className="text-primary" />
                      {scene.snippetLabel}
                    </span>
                    <span className="font-mono text-[0.65rem] text-muted-foreground/70">
                      read-only
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground sm:text-[0.8rem]">
                    <code>{scene.snippet}</code>
                  </pre>
                </div>
              )}

              <div className="space-y-3">
                {scene.choices.map((choice, index) => (
                  <button
                    key={choice.next}
                    type="button"
                    onClick={() => choose(choice)}
                    className="group flex w-full items-center justify-between gap-4 rounded-xl border border-border bg-background/55 px-4 py-3.5 text-left text-sm font-medium text-foreground transition-all hover:border-primary/45 hover:bg-primary/10 sm:px-5 sm:py-4 sm:text-base"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-border bg-card font-mono text-xs font-bold text-muted-foreground transition-colors group-hover:border-primary/40 group-hover:text-primary">
                        {index + 1}
                      </span>
                      <span>{choice.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-xs font-mono text-muted-foreground">
                      <span className="hidden sm:inline">+{choice.minutes}m</span>
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover:translate-x-1 group-hover:text-primary"
                      />
                    </span>
                  </button>
                ))}
              </div>

              <p className="mt-5 text-xs text-muted-foreground">
                Shortcuts:{" "}
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">1</kbd>–
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">
                  {scene.choices.length}
                </kbd>{" "}
                choose ·{" "}
                <kbd className="rounded border border-border px-1.5 py-0.5 font-mono">L</kbd>{" "}
                incident timeline
              </p>
            </>
          ) : (
            <div className="py-2 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3.5 py-1.5 font-mono text-xs font-bold">
                <span className={scene.tone}>{scene.badge}</span>
              </div>

              <div className="mx-auto my-3 grid h-14 w-14 place-items-center rounded-2xl border border-border bg-background/60">
                <EndingIcon size={26} className={scene.tone} />
              </div>

              <h2 className="text-2xl font-black text-foreground sm:text-3xl">{scene.title}</h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {scene.body}
              </p>

              <div className="mx-auto my-6 grid max-w-lg grid-cols-3 gap-3">
                <div className="rounded-xl border border-border bg-background/50 p-3">
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Duration
                  </div>
                  <div className="mt-0.5 font-mono text-base font-bold text-foreground">
                    {run.minutes}m
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-background/50 p-3">
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Health
                  </div>
                  <div className={`mt-0.5 font-mono text-base font-bold ${stabilityTone}`}>
                    {run.stability}%
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-background/50 p-3">
                  <div className="text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Rank
                  </div>
                  <div className={`mt-0.5 font-mono text-base font-black ${scene.tone}`}>
                    {scene.rank}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <Button
                  type="button"
                  onClick={restart}
                  className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15"
                >
                  <RotateCcw size={16} />
                  Play Another Path
                </Button>
                {undoStack.length > 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={stepBack}
                    className="border-border bg-background/60"
                  >
                    <Undo2 size={16} />
                    Rewind Last Choice
                  </Button>
                )}
                <Button asChild variant="outline" className="border-border bg-background/60">
                  <Link to="/games/react-quiz">Try React Quiz</Link>
                </Button>
              </div>
            </div>
          )}
        </motion.article>
      </AnimatePresence>

      {/* Collapsible Incident Log Timeline */}
      <div className="mt-5 rounded-2xl border border-border bg-card/55 backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setShowLogs((prev) => !prev)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-[.18em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className="inline-flex items-center gap-2">
            <Terminal size={14} className="text-primary" />
            Incident Log ({run.logs.length} events)
          </span>
          {showLogs ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
        {showLogs && (
          <div className="border-t border-border/80 px-5 py-4 font-mono text-xs leading-relaxed text-muted-foreground">
            {run.logs.map((entry, idx) => (
              <div key={idx} className="py-1">
                {entry}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Endings Compendium */}
      <section className="mt-8 rounded-[1.75rem] border border-border bg-card/55 p-6 backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[.22em] text-primary">
              Compendium
            </p>
            <h3 className="text-lg font-bold text-foreground">All Incident Endings</h3>
          </div>
          <span className="font-mono text-xs text-muted-foreground">
            {discovered.length} / {ENDINGS_META.length} unlocked
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {ENDINGS_META.map((item) => {
            const unlocked = discovered.includes(item.id);
            return (
              <div
                key={item.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  unlocked
                    ? "border-primary/35 bg-primary/10"
                    : "border-border/70 bg-background/40 opacity-75"
                }`}
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg font-mono text-xs font-black ${
                    unlocked
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground"
                  }`}
                >
                  {unlocked ? item.rank : <Lock size={13} />}
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {unlocked ? item.title : "Undiscovered Ending"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.hint}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </GamePageShell>
  );
};

export default DebugAdventure;
