import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { loadAnalytics, trackEvent, trackPageView } from "@/lib/analytics";

const Analytics = () => {
  const location = useLocation();
  const [analyticsReady, setAnalyticsReady] = useState(false);

  // Analytics is deliberately scheduled only after the page's load event,
  // then deferred until the browser is idle. It never participates in the
  // intro's readiness conditions or the initial rendering path.
  useEffect(() => {
    let cancelled = false;
    let idleId;
    let fallbackTimer;
    let loadListener;

    const initializeWhenIdle = () => {
      const initialize = () => {
        if (cancelled) return;
        loadAnalytics();
        setAnalyticsReady(true);
      };

      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(initialize, { timeout: 3000 });
      } else {
        fallbackTimer = window.setTimeout(initialize, 1200);
      }
    };

    if (document.readyState === "complete") {
      initializeWhenIdle();
    } else {
      loadListener = initializeWhenIdle;
      window.addEventListener("load", loadListener, { once: true });
    }

    return () => {
      cancelled = true;
      if (loadListener) window.removeEventListener("load", loadListener);
      if (idleId !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (analyticsReady) trackPageView(location);
  }, [location, analyticsReady]);

  useEffect(() => {
    const trackOutboundClick = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!link || link.href.startsWith(window.location.origin)) return;

      trackEvent("outbound_click", {
        link_domain: new URL(link.href).hostname,
        link_text: link.textContent.trim().slice(0, 100),
      });
    };

    document.addEventListener("click", trackOutboundClick);
    return () => document.removeEventListener("click", trackOutboundClick);
  }, []);

  return null;
};

export default Analytics;
