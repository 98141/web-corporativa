import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return undefined;
    }

    const targetId = decodeURIComponent(hash.replace("#", ""));
    let attempts = 0;
    let frameId = 0;
    let timeoutId = 0;

    function tryScroll() {
      const element = document.getElementById(targetId);

      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      attempts += 1;
      if (attempts < 40) {
        timeoutId = window.setTimeout(() => {
          frameId = window.requestAnimationFrame(tryScroll);
        }, 50);
      }
    }

    timeoutId = window.setTimeout(tryScroll, 0);

    return () => {
      window.clearTimeout(timeoutId);
      window.cancelAnimationFrame(frameId);
    };
  }, [pathname, hash]);

  return null;
}

export default ScrollManager;
