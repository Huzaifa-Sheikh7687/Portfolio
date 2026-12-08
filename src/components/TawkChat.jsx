import { useEffect } from "react";

const TAWK_SRC = "https://embed.tawk.to/6a633c5eab56b61d47724bbc/1ju9q7k9m";

// Loads the Tawk.to live-chat widget AFTER the page has finished loading and the
// browser is idle (or on first user interaction), so it never blocks first paint.
export default function TawkChat() {
  useEffect(() => {
    if (document.querySelector(`script[src="${TAWK_SRC}"]`)) return;

    let loaded = false;
    const events = ["scroll", "pointerdown", "keydown", "touchstart"];

    const load = () => {
      if (loaded) return;
      loaded = true;
      events.forEach((e) => window.removeEventListener(e, load));

      window.Tawk_API = window.Tawk_API || {};
      window.Tawk_LoadStart = new Date();

      const script = document.createElement("script");
      script.async = true;
      script.src = TAWK_SRC;
      script.charset = "UTF-8";
      script.setAttribute("crossorigin", "*");
      document.head.appendChild(script);
    };

    events.forEach((e) => window.addEventListener(e, load, { once: true, passive: true }));
    const timer = setTimeout(load, 5000); // fallback: load after 5s even without interaction

    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, load));
    };
  }, []);

  return null; // renders nothing, only injects the chat script
}