import { useEffect } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";

const portfolioAnchors = new Set(["about", "games", "academy", "mentoring", "production", "timeline", "proof", "foundation", "workshop", "faq", "mentee-reviews"]);

const ScrollToHashElement = () => {
  const { hash, key, pathname, search } = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (!hash) {
      // A new page starts at the top, including returning home from Academy.
      // Leave browser Back/Forward restoration and initial loads alone.
      if (navigationType !== "POP") window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      // A malformed escape sequence must not break navigation.
    }

    // Preserve bookmarks to the portfolio that used to live at the root.
    if (pathname === "/" && portfolioAnchors.has(id)) {
      navigate({ pathname: "/mikhail/", search, hash }, { replace: true });
      return;
    }

    let frame = 0;
    let resizeObserver: ResizeObserver | undefined;
    let correctionFrame = 0;
    const stopFollowing = () => {
      resizeObserver?.disconnect();
      window.cancelAnimationFrame(correctionFrame);
      window.removeEventListener("wheel", stopFollowing);
      window.removeEventListener("touchstart", stopFollowing);
      window.removeEventListener("pointerdown", stopFollowing);
      window.removeEventListener("keydown", stopFollowing);
    };
    const scrollToTarget = () => {
      frame = 0;
      const element = document.getElementById(id);
      if (!element) return;
      observer.disconnect();
      let closedDetails = element.closest<HTMLDetailsElement>("details:not([open])");
      while (closedDetails) {
        closedDetails.open = true;
        closedDetails = closedDetails.parentElement?.closest<HTMLDetailsElement>("details:not([open])") ?? null;
      }
      element.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
      // Lazy article images can change the layout after a saved-section jump.
      // Keep that section in place until the reader takes over navigation.
      const article = element.closest("[data-academy-reading]");
      if (article && typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => {
          window.cancelAnimationFrame(correctionFrame);
          correctionFrame = window.requestAnimationFrame(() => element.scrollIntoView({ behavior: "instant", block: "start" }));
        });
        resizeObserver.observe(article);
        window.addEventListener("wheel", stopFollowing, { passive: true });
        window.addEventListener("touchstart", stopFollowing, { passive: true });
        window.addEventListener("pointerdown", stopFollowing, { passive: true });
        window.addEventListener("keydown", stopFollowing);
      }
    };
    const scheduleScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(scrollToTarget);
    };
    // Lazy routes can commit after this effect. Observe DOM additions until
    // the destination exists, and scroll after the page's mount effects.
    const observer = new MutationObserver(scheduleScroll);
    observer.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });
    scheduleScroll();

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      stopFollowing();
    };
  }, [hash, key, navigationType, pathname, search, navigate]);

  return null;
};

export default ScrollToHashElement;
