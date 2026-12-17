import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// After a new release, an open tab may ask for page files that no longer exist. Reload once to get the new version.
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem("reloaded-at") ?? 0);
  if (Date.now() - last < 10_000) return;
  event.preventDefault();
  sessionStorage.setItem("reloaded-at", String(Date.now()));
  window.location.reload();
});

createRoot(document.getElementById("root")!).render(<App />);
