import React from "react";
import { Helmet } from "react-helmet-async";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import ScrollToTop from "@/components/layout/ScrollToTop";

export function readStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function removeStorage(key) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

const GamePageShell = ({
  title,
  description,
  eyebrow,
  heading,
  subtitle,
  maxWidthClass = "max-w-3xl",
  backTo = "/games",
  backLabel = "All games",
  children,
}) => {
  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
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
            <div className={`mx-auto ${maxWidthClass}`}>
              <div className="mb-8">
                <Link
                  to={backTo}
                  className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <ArrowLeft size={14} />
                  {backLabel}
                </Link>

                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[.25em] text-primary">
                  {eyebrow}
                </p>
                <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl">
                  {heading}
                </h1>
                {subtitle && (
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </div>
          </div>
        </main>

        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
};

export default GamePageShell;
