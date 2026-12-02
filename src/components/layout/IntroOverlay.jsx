import { useEffect, useState } from "react";

const LOGO_PATH =
  "M 536 3 L 448 3 L 470 20 L 423 137 L 443 161 L 360 161 L 335 210 L 426 210 C 474 210 480 197 491 164 L 542 13 Z M 397 45 C 403 23 382 1 344 2 L 18 3 L 140 97 L 8 210 L 160 211 L 191 136 L 224 136 L 256 210 L 323 210 L 331 198 L 292 138 C 342 141 368 119 378 93 Z M 315 74 L 308 86 C 303 98 292 94 282 95 L 211 95 L 205 98 L 215 66 L 198 50 L 321 50 L 326 54 Z M 897 3 L 570 3 L 590 20 L 513 210 L 586 210 L 613 136 L 646 136 L 686 210 L 839 210 L 717 136 C 741 138 749 136 763 125 Z M 626 98 L 636 66 L 619 51 L 746 51 L 728 85 C 726 90 721 94 714 94 L 632 95 Z";

const ANIMATION_DURATION = 2200;
const EXIT_DURATION = 520;
const SLOW_LOADING_AFTER = 4500;

const loadingFacts = [
  "This portfolio is built with React and Vite.",
  "The projects span frontend interfaces, backend APIs and real-time applications.",
  "Production deployments are part of the work — not an afterthought.",
  "Good user experiences depend on performance as much as appearance.",
  "Small details make a digital product feel thoughtfully finished.",
];

export default function IntroOverlay() {
  // Keep this class in the server-rendered markup. CSS animation must start on
  // the first paint, not after hydration, otherwise the filled logo flashes first.
  const [animationFinished, setAnimationFinished] = useState(false);
  const [appReady, setAppReady] = useState(false);
  const [slowLoading, setSlowLoading] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [progress, setProgress] = useState(8);
  const [exiting, setExiting] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Prerendered HTML keeps this component for hydration parity, but crawlers
    // and automation never activate the visual intro or its loading timers.
    if (!document.documentElement.classList.contains("has-browser-intro")) {
      setVisible(false);
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = [];

    const schedule = (callback, delay) => {
      const timer = window.setTimeout(callback, delay);
      timers.push(timer);
    };

    if (reducedMotion) {
      setAnimationFinished(true);
      setProgress(88);
    } else {
      // The SVG animation is already running from first paint.
      schedule(() => setAnimationFinished(true), ANIMATION_DURATION);
      schedule(() => setProgress(28), 250);
      schedule(() => setProgress(48), 700);
      schedule(() => setProgress(66), 1250);
      schedule(() => setProgress(78), 1800);
    }

    schedule(() => setSlowLoading(true), SLOW_LOADING_AFTER);

    let cancelled = false;
    let loadListener;

    const markReady = async () => {
      setProgress(90);
      try {
        if (document.fonts?.ready) await document.fonts.ready;
      } catch {
        // A font-loading failure must never block the portfolio.
      }
      if (!cancelled) {
        setProgress(100);
        setAppReady(true);
      }
    };

    if (document.readyState === "complete") {
      markReady();
    } else {
      loadListener = () => markReady();
      window.addEventListener("load", loadListener, { once: true });
    }

    return () => {
      cancelled = true;
      timers.forEach(window.clearTimeout);
      if (loadListener) window.removeEventListener("load", loadListener);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!slowLoading || appReady) return undefined;
    const factTimer = window.setInterval(() => {
      setFactIndex((current) => (current + 1) % loadingFacts.length);
    }, 3600);
    return () => window.clearInterval(factTimer);
  }, [slowLoading, appReady]);

  useEffect(() => {
    if (!appReady || !animationFinished) return undefined;

    setExiting(true);
    const exitTimer = window.setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = "";
    }, EXIT_DURATION);

    return () => window.clearTimeout(exitTimer);
  }, [appReady, animationFinished]);

  const skipIntro = () => {
    setProgress(100);
    setAnimationFinished(true);
    setAppReady(true);
  };

  if (!visible) return null;

  return (
    <div
      className={`intro-overlay is-animating${exiting ? " is-exiting" : ""}`}
      role="status"
      aria-label="RJRYT — Where ideas become reality"
      aria-live="polite"
    >
      <div className="intro-overlay__content">
        <svg
          className="intro-overlay__logo"
          viewBox="2 -3 901 231"
          role="img"
          aria-label="RJR"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            pathLength="1"
            d={LOGO_PATH}
            fill="currentColor"
            fillOpacity="0"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            strokeDasharray="1"
            strokeDashoffset="1"
            fillRule="evenodd"
            clipRule="evenodd"
          />
        </svg>

        <span className="intro-overlay__line" aria-hidden="true" />
        <p className="intro-overlay__tagline">Where ideas become reality</p>

        <div className="intro-loading" aria-label="Loading portfolio">
          <div className="intro-loading__meta">
            <span className="intro-loading__status">
              <span className="intro-loading__spinner" aria-hidden="true" />
              {appReady ? "Ready" : slowLoading ? "Taking a little longer…" : "Preparing your experience"}
            </span>
            <span className="intro-loading__percent" aria-hidden="true">
              {progress}%
            </span>
          </div>
          <div
            className="intro-loading__track"
            role="progressbar"
            aria-label="Portfolio loading progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span className="intro-loading__bar" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {slowLoading && !appReady && (
          <div className="intro-loading__fact" aria-live="polite">
            <span className="intro-loading__fact-label">While you wait</span>
            <p key={factIndex}>{loadingFacts[factIndex]}</p>
          </div>
        )}
      </div>

      <button type="button" className="intro-overlay__skip" onClick={skipIntro}>
        Skip intro
      </button>
    </div>
  );
}
