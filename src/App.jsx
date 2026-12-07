import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Navigate } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server";
import { HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import About from "./pages/About";
import Services from "./pages/Services";
import Skills from "./pages/Skills";
import Contact from "./pages/Contact";
import BlogPage from "./pages/BlogPage";
import BlogPost from "./pages/BlogPost";
import ProjectsPage from "./pages/ProjectsPage";
import ProjectDetail from "./pages/ProjectDetail";
import RedirectPage from "./pages/RedirectPage";
import NotFound from "./pages/NotFound";
import Team from "./pages/Team";
import ErrorPage from "./pages/ErrorPage";
import Games from "./pages/Games";
import DebugAdventure from "./components/games/DebugAdventure";
import ReactQuiz from "./components/games/ReactQuiz";
import GlobalSEO from "./components/SEO";
import AutoScrollToTop from "./components/layout/AutoScrollToTop";
import Analytics from "./components/Analytics";
import RouteTransitions from "./components/layout/RouteTransitions";
import IntroOverlay from "./components/layout/IntroOverlay";
import CustomCursor from "./components/interactions/CustomCursor";
import GlobalInteractions from "./components/interactions/GlobalInteractions";

const queryClient = new QueryClient();

const App = ({ isServer = false, location = "/", helmetContext = {} }) => {
  useEffect(() => {
    // Browser-only logic is safe in useEffect
    let savedTheme = "dark";
    try {
      savedTheme = localStorage.getItem("theme") || "dark";
    } catch {}
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
    document.documentElement.classList.toggle("light", savedTheme === "light");

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => {
          console.log("[serviceWorker]: SW registered");
        })
        .catch(() => {
          console.log("[serviceWorker]: SW registration failed");
        });
    }
  }, []);

  const ConditionRouter = ({ children }) => {
    return isServer ? (
      <StaticRouter location={location}>{children}</StaticRouter>
    ) : (
      <BrowserRouter>{children}</BrowserRouter>
    );
  };

  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider context={helmetContext}>
        <CustomCursor />
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <IntroOverlay />
          <ConditionRouter>
            <GlobalInteractions />
            <AutoScrollToTop />
            <Analytics />
            <GlobalSEO />
            <RouteTransitions>
              <Route path="/" element={<Index />} />
              <Route path="/index.html" element={<Navigate to="/" replace />} />
              <Route path="/404.html" element={<Navigate to="/" replace />} />
              <Route path="/about" element={<About />} />
              <Route path="/services" element={<Services />} />
              <Route path="/skills" element={<Skills />} />
              <Route path="/team" element={<Team />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="/r/:key" element={<RedirectPage />} />
              <Route path="/error" element={<ErrorPage />} />
              <Route path="/games" element={<Games />} />
              <Route path="/games/debug-adventure" element={<DebugAdventure />} />
              <Route path="/games/react-quiz" element={<ReactQuiz />} />
              <Route path="*" element={<NotFound />} />
            </RouteTransitions>
          </ConditionRouter>
        </TooltipProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
};

export default App;
