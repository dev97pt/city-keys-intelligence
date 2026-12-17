import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Lightbulb } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { PageEmpty, PageError, PageSpinner } from "@/components/dashboard/PageStates";

export default function Tips() {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const { data: tips, isPending, isError, refetch } = useQuery({
    queryKey: ["tips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tips")
        .select("id, title, body, tags")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const tags = useMemo(() => [...new Set((tips ?? []).flatMap((t) => t.tags))].sort((a, b) => a.localeCompare(b)), [tips]);
  const shown = activeTag ? (tips ?? []).filter((t) => t.tags.includes(activeTag)) : tips ?? [];

  const filterClass = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-3xl font-semibold text-foreground">Tips</h1>
      <p className="mt-2 text-sm text-muted-foreground">Short, practical advice for living and buying in Portugal.</p>

      {isPending ? <PageSpinner /> : isError ? (
        <PageError text="Tips couldn't be loaded." onRetry={() => refetch()} />
      ) : tips.length === 0 ? (
        <PageEmpty
          icon={Lightbulb}
          text="No tips yet"
          detail="New tips will appear here. Meanwhile, the City Papers cover the essentials for each city."
          action={<Button asChild variant="outline"><Link to="/dashboard/city-papers">Read the City Papers</Link></Button>}
        />
      ) : (
        <>
          {tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter tips by tag">
              <button type="button" aria-pressed={!activeTag} className={filterClass(!activeTag)} onClick={() => setActiveTag(null)}>All</button>
              {tags.map((t) => (
                <button key={t} type="button" aria-pressed={activeTag === t} className={filterClass(activeTag === t)} onClick={() => setActiveTag(t)}>{t}</button>
              ))}
            </div>
          )}
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {shown.map((t) => (
              <li key={t.id} className="py-6">
                <h2 className="text-balance font-serif text-lg font-semibold text-foreground">{t.title}</h2>
                <p className="mt-2 max-w-prose whitespace-pre-line text-pretty text-sm leading-relaxed text-foreground/80">{t.body}</p>
                {t.tags.length > 0 && <p className="mt-3 text-xs text-muted-foreground">{t.tags.join(", ")}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
