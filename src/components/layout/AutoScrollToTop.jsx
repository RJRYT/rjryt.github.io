import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const AutoScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 120);
      isFirstRender.current = false;
      return () => window.clearTimeout(timer);
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return undefined;
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    return undefined;
  }, [pathname, hash]);

  return null;
};

export default AutoScrollToTop;
