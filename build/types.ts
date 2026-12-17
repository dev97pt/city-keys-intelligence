export interface PageRequest {
  route: string;
  /** Data the page would otherwise fetch, by query key. */
  queries?: [key: unknown[], data: unknown][];
}

export interface RenderedPage {
  route: string;
  html: string;
  meta: { title: string; description: string; path: string } | null;
  data: unknown;
}
