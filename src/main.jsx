import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import "./App.css";

const rootElement = document.getElementById("root");
const userAgent = navigator.userAgent || "";
const isAutomatedOrCrawler =
  navigator.webdriver === true ||
  /bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit|twitterbot|linkedinbot|whatsapp|telegrambot|google-inspectiontool|pagespeed|lighthouse|headlesschrome/i.test(
    userAgent,
  ) ||
  Boolean(window.callPhantom || window._phantom);

// The intro remains in prerendered markup for hydration consistency, but its
// CSS visibility is enabled only for an ordinary interactive browser session.
document.documentElement.classList.toggle("has-browser-intro", !isAutomatedOrCrawler);
document.documentElement.classList.toggle("is-crawler", isAutomatedOrCrawler);
document.documentElement.classList.add("js-hydrated");

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, <App isServer={false} />, {
    onRecoverableError(error) {
      console.error("[React hydration]", error);
    },
  });
} else {
  createRoot(rootElement).render(<App isServer={false} />);
}
