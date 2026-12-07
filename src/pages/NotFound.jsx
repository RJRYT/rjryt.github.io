import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Terminal, Code2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>Page Not Found | RJRYT</title>
        <meta
          name="description"
          content="The requested page could not be found on the RJRYT portfolio."
        />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href="https://rjryt.com/" />
      </Helmet>

      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
        <div
          className="portfolio-grid pointer-events-none absolute inset-0 opacity-45"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,_hsl(var(--primary)/.14),_transparent_42%),radial-gradient(ellipse_at_80%_80%,_hsl(var(--accent)/.10),_transparent_42%)]"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="relative z-10 w-full max-w-xl rounded-[1.75rem] border border-border bg-card/65 p-6 text-center shadow-2xl shadow-black/10 backdrop-blur-xl sm:p-9"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.25em] text-primary">
            Route not found
          </p>
          <h1 className="gradient-text mb-3 text-6xl font-black tracking-tight sm:text-7xl">404</h1>
          <h2 className="mb-2 text-xl font-bold text-foreground sm:text-2xl">
            This route wandered off the map
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm leading-relaxed text-muted-foreground">
            The page you're looking for doesn't exist — head back home or try one of the developer
            games below.
          </p>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              asChild
              className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/15"
            >
              <Link to="/">
                <Home className="h-4 w-4" />
                Go Home
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="border-border bg-background/60"
              aria-label="Go Back"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </Button>
          </div>

          <div className="mt-7 border-t border-border/75 pt-6">
            <p className="mb-3 text-[0.68rem] font-semibold uppercase tracking-[.22em] text-muted-foreground">
              Interactive playground
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Link
                to="/games/debug-adventure"
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background/55 px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary"
              >
                <Terminal size={14} className="text-primary" />
                Debug Adventure
              </Link>
              <Link
                to="/games/react-quiz"
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-background/55 px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/45 hover:text-primary"
              >
                <Code2 size={14} className="text-accent" />
                Is It React? Quiz
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default NotFound;
