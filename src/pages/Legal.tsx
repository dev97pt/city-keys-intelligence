import { useEffect, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Navbar } from "@/components/landing/Navbar";
import { TERMS_VERSION } from "@/config/site";
import { usePageMeta } from "@/lib/pageMeta";
import privacyEn from "@/content/legal/privacy.en.md?raw";
import privacyPt from "@/content/legal/privacy.pt.md?raw";
import termsEn from "@/content/legal/terms.en.md?raw";
import termsPt from "@/content/legal/terms.pt.md?raw";

const PAGES = {
  privacy: {
    en: { title: "Privacy policy", description: "What personal data Keys to the City collects, why, who can see it, and your rights.", text: privacyEn },
    pt: { title: "Política de privacidade", description: "Que dados pessoais a Keys to the City recolhe, porquê, quem os pode ver e os seus direitos.", text: privacyPt },
  },
  terms: {
    en: { title: "Terms of membership", description: "The rules for applying to and using a Keys to the City membership.", text: termsEn },
    pt: { title: "Termos de adesão", description: "As regras para se candidatar à Keys to the City e usar a sua adesão.", text: termsPt },
  },
};

const LABELS = {
  en: { effective: "Effective", locale: "en-GB", other: "Ler em português", basis: "Legal basis: ", home: "Back to the main page" },
  pt: { effective: "Em vigor desde", locale: "pt-PT", other: "Read in English", basis: "Fundamento legal: ", home: "Voltar à página principal" },
};

const linkClass = "text-primary underline underline-offset-4 break-words";

const components: Components = {
  h2: ({ children }) => <h2 className="mt-12 text-balance font-serif text-2xl font-semibold text-foreground">{children}</h2>,
  p: ({ children }) => <p className="mt-4">{children}</p>,
  ul: ({ children }) => <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-primary">{children}</ul>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  a: ({ href = "", children }) =>
    href.startsWith("/") ? (
      <Link to={href} className={linkClass}>{children}</Link>
    ) : (
      <a href={href} className={linkClass}>{children}</a>
    ),
  // On phones each row stacks, so nothing scrolls sideways
  table: ({ children }) => <table className="mt-6 block w-full text-left text-sm sm:table">{children}</table>,
  thead: ({ children }) => <thead className="sr-only sm:not-sr-only sm:table-header-group">{children}</thead>,
  tbody: ({ children }) => <tbody className="block sm:table-row-group">{children}</tbody>,
  tr: ({ children }) => <tr className="block border-b border-border py-3 sm:table-row sm:py-0">{children}</tr>,
  th: ({ children }) => <th scope="col" className="pb-3 pr-6 align-top font-semibold text-foreground">{children}</th>,
  td: ({ children }) => <td className="block py-1 align-top first:text-foreground sm:table-cell sm:py-3 sm:pr-6 max-sm:[&:nth-child(3)]:before:content-[var(--basis)]">{children}</td>,
};

export default function Legal({ page }: { page: keyof typeof PAGES }) {
  const [params, setParams] = useSearchParams();
  const lang = params.get("lang") === "pt" ? "pt" : "en";
  const { title, text } = PAGES[page][lang];
  const labels = LABELS[lang];

  usePageMeta({ title: `${title} | Keys to the City`, description: PAGES[page][lang].description, path: `/${page}` });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main
        lang={lang}
        style={{ "--basis": JSON.stringify(labels.basis) } as CSSProperties}
        className="mx-auto max-w-3xl px-6 pb-24 pt-32 text-base leading-relaxed text-muted-foreground"
      >
        <h1 className="text-balance font-serif text-4xl font-semibold text-foreground md:text-5xl">{title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <p>
            {labels.effective}{" "}
            {new Date(`${TERMS_VERSION}T12:00:00`).toLocaleDateString(labels.locale, { day: "numeric", month: "long", year: "numeric" })}
          </p>
          <button
            type="button"
            lang={lang === "pt" ? "en" : "pt"}
            onClick={() => setParams(lang === "pt" ? {} : { lang: "pt" }, { replace: true })}
            className={linkClass}
          >
            {labels.other}
          </button>
        </div>
        <div className="mt-8">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{text}</ReactMarkdown>
        </div>
        <Link to="/" className={`mt-12 inline-block text-sm ${linkClass}`}>{labels.home}</Link>
      </main>
    </div>
  );
}
