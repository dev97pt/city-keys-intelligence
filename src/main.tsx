import { hydrate, QueryClient } from "@tanstack/react-query";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.tsx";
import { preloadPage } from "./lib/readyPage";
import "./index.css";

// After a new release, an open tab may ask for page files that no longer exist. Reload once to get the new version.
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem("reloaded-at") ?? 0);
  if (Date.now() - last < 10_000) return;
  event.preventDefault();
  sessionStorage.setItem("reloaded-at", String(Date.now()));
  window.location.reload();
});

const root = document.getElementById("root")!;
const queryClient = new QueryClient();

// Pages written at build time carry the data they were written with (see build/publicPages.ts).
const data = document.getElementById("page-data")?.textContent;
if (data) hydrate(queryClient, JSON.parse(data));

const app = <App queryClient={queryClient} router={BrowserRouter} />;
// The Portuguese legal texts share an address with the ready-made English ones, so they start fresh.
const isReady = root.hasChildNodes() && !new URLSearchParams(window.location.search).has("lang");
if (isReady) {
  const path = window.location.pathname.slice(import.meta.env.BASE_URL.length - 1) || "/";
  const start = () => hydrateRoot(root, app);
  // If the page's code can't be fetched, start anyway and let the normal error handling deal with it.
  Promise.resolve(preloadPage(path)).then(start, start);
} else {
  root.replaceChildren();
  createRoot(root).render(app);
}
