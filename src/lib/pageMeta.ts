import { useEffect } from "react";
import { publicUrl } from "@/config/site";

export interface PageMeta {
  title: string;
  description: string;
  /** Address inside the app, such as "/explore". */
  path: string;
}

export const HOME_META: PageMeta = {
  title: "Keys to the City",
  description: "The insider platform for internationals building life abroad.",
  path: "/",
};

let renderedMeta: PageMeta | null = null;

/** Details of the page just rendered. Used only when pages are written at build time. */
export const takeRenderedMeta = () => {
  const meta = renderedMeta;
  renderedMeta = null;
  return meta;
};

const set = (selector: string, value: string) => document.head.querySelector(selector)?.setAttribute("content", value);

function apply({ title, description }: PageMeta) {
  document.title = title;
  set('meta[name="description"]', description);
  set('meta[property="og:title"]', title);
  set('meta[name="twitter:title"]', title);
  set('meta[property="og:description"]', description);
  set('meta[name="twitter:description"]', description);
}

function setCanonical(url: string | null) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!url) return link?.remove();
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
}

/** Title, description and main address of a public page. Pass null while its data is loading. */
export function usePageMeta(meta: PageMeta | null) {
  if (import.meta.env.SSR) renderedMeta = meta;
  const { title, description, path } = meta ?? {};

  useEffect(() => {
    if (!title || !description || !path) return;
    apply({ title, description, path });
    setCanonical(publicUrl(path));
    return () => {
      apply(HOME_META);
      setCanonical(null);
    };
  }, [title, description, path]);
}
