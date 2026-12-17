import { lazy, type ComponentType } from "react";

type Load<P> = () => Promise<{ default: ComponentType<P> }>;

const pages: { path: RegExp; preload: () => Promise<void> }[] = [];

/**
 * A page loaded only when visited, like `lazy`, but one that can be fetched before the app starts.
 * For pages whose text is already in the HTML: if React has to wait for their code
 * while taking over, it throws the ready-made text away and draws the page again.
 */
export function readyPage<P extends object>(path: RegExp, load: Load<P>) {
  const Lazy = lazy(load) as unknown as ComponentType<P>;
  let Loaded: ComponentType<P> | null = null;
  pages.push({
    path,
    preload: async () => {
      Loaded = (await load()).default;
    },
  });
  return (props: P) => (Loaded ? <Loaded {...props} /> : <Lazy {...props} />);
}

/** Fetches the code of the page at this address. Call it before the app starts, never after. */
export const preloadPage = (path: string) => pages.find((page) => page.path.test(path))?.preload();
