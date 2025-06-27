import { useEffect, useRef } from "react";

function getDeviceType() {
  const ua = navigator.userAgent;
  if (/Mobi|Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

function sendAnalyticsEvent(event: any) {
  fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(event),
  });
}

export function useAnalytics(enabled: boolean) {
  const maxScroll = useRef(0);
  const startTime = useRef(Date.now());
  const lastPage = useRef(window.location.pathname);

  useEffect(() => {
    if (!enabled) return;
    // Clicks
    const handleClick = (e: MouseEvent) => {
      const path = e.composedPath?.() || [];
      const selector = path
        .map((el: any) => {
          if (!el || !el.tagName) return null;
          let sel = el.tagName.toLowerCase();
          if (el.id) sel += `#${el.id}`;
          if (el.className && typeof el.className === "string") sel += `.${el.className.split(" ").join(".")}`;
          return sel;
        })
        .filter(Boolean)
        .slice(0, 5)
        .join(" > ");
      sendAnalyticsEvent({
        type: "click",
        details: {
          selector,
          x: e.clientX,
          y: e.clientY,
          device: getDeviceType(),
        },
        page: window.location.pathname,
      });
    };
    window.addEventListener("click", handleClick);

    // Scroll
    const handleScroll = () => {
      const scroll = window.scrollY + window.innerHeight;
      if (scroll > maxScroll.current) {
        maxScroll.current = scroll;
      }
    };
    window.addEventListener("scroll", handleScroll);

    // Pageview
    const sendPageview = () => {
      sendAnalyticsEvent({
        type: "pageview",
        details: { device: getDeviceType() },
        page: window.location.pathname,
      });
      lastPage.current = window.location.pathname;
      startTime.current = Date.now();
      maxScroll.current = window.scrollY + window.innerHeight;
    };
    sendPageview();

    // Detect route changes (react-router-dom)
    const origPush = window.history.pushState;
    window.history.pushState = function (...args) {
      origPush.apply(this, args);
      setTimeout(sendPageview, 0);
    };
    window.addEventListener("popstate", sendPageview);

    // Tiempo en página y scroll depth al salir
    const handleUnload = () => {
      const scrollHeight = document.body.scrollHeight || 1;
      const scrollPercent = Math.min(100, Math.round((maxScroll.current / scrollHeight) * 100));
      sendAnalyticsEvent({
        type: "leave",
        details: {
          maxScroll: maxScroll.current,
          scrollPercent,
          device: getDeviceType(),
        },
        page: lastPage.current,
        duration: Date.now() - startTime.current,
      });
    };
    window.addEventListener("beforeunload", handleUnload);
    window.addEventListener("pagehide", handleUnload);

    return () => {
      window.removeEventListener("click", handleClick);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("popstate", sendPageview);
      window.removeEventListener("beforeunload", handleUnload);
      window.removeEventListener("pagehide", handleUnload);
      window.history.pushState = origPush;
    };
  }, [enabled]);
} 