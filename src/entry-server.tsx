import { Writable } from "node:stream";
import { dehydrate, QueryClient } from "@tanstack/react-query";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import type { PageRequest, RenderedPage } from "../build/types";
import App from "./App";
import { takeRenderedMeta } from "./lib/pageMeta";

/** Writes one page as HTML. Runs only during the build. */
export async function render({ route, queries = [] }: PageRequest): Promise<RenderedPage> {
  const queryClient = new QueryClient();
  // Marked as old, so the browser shows it at once and still checks for changes.
  queries.forEach(([key, data]) => queryClient.setQueryData(key, data, { updatedAt: 1 }));
  const location = import.meta.env.BASE_URL.replace(/\/$/, "") + route;

  const html = await new Promise<string>((resolve, reject) => {
    let text = "";
    const output = new Writable({
      write(chunk, _encoding, done) {
        text += chunk;
        done();
      },
      final(done) {
        resolve(text);
        done();
      },
    });
    const { pipe } = renderToPipeableStream(
      <App
        queryClient={queryClient}
        router={({ basename, children }) => (
          <StaticRouter basename={basename} location={location}>{children}</StaticRouter>
        )}
      />,
      // Waits for pages that load on demand.
      { onAllReady: () => pipe(output), onError: reject },
    );
  });
  return { route, html, meta: takeRenderedMeta(), data: queries.length ? dehydrate(queryClient) : null };
}
