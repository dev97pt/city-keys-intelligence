import { Link } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, ExternalLink, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageEmpty, PageError, PageSpinner } from "@/components/dashboard/PageStates";

export default function Templates() {
  const [downloading, setDownloading] = useState<string | null>(null);
  const { data: templates, isPending, isError, refetch } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resources")
        .select("id, title, description, file_path, file_url")
        .eq("is_published", true)
        .order("title");
      if (error) throw error;
      return data;
    },
  });

  const download = async (id: string, path: string) => {
    setDownloading(id);
    const fileName = path.split("/").pop();
    const { data, error } = await supabase.storage.from("templates").createSignedUrl(path, 60, { download: fileName });
    setDownloading(null);
    if (error) {
      toast.error("That file couldn't be downloaded. Please try again.");
      return;
    }
    window.location.assign(data.signedUrl);
  };

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-serif text-3xl font-semibold text-foreground">Templates</h1>
      <p className="mt-2 text-sm text-muted-foreground">Ready-to-use documents and checklists for your move and purchase.</p>

      {isPending ? <PageSpinner /> : isError ? (
        <PageError text="Templates couldn't be loaded." onRetry={() => refetch()} />
      ) : templates.length === 0 ? (
        <PageEmpty
          icon={FileText}
          text="No templates yet"
          detail="New templates will appear here. If you need a document now, we can introduce you to a professional."
          action={<Button asChild variant="outline"><Link to="/dashboard/partners">Ask for an introduction</Link></Button>}
        />
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <li key={t.id} className="flex flex-col rounded-lg border border-border bg-card p-5">
              <h2 className="text-balance font-serif text-lg font-semibold text-foreground">{t.title}</h2>
              {t.description && <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">{t.description}</p>}
              <div className="mt-auto pt-5">
                {t.file_path ? (
                  <Button variant="outline" size="sm" disabled={downloading === t.id} onClick={() => download(t.id, t.file_path)} aria-label={`Download ${t.title}`}>
                    {downloading === t.id ? <Loader2 className="animate-spin" /> : <Download />} Download
                  </Button>
                ) : t.file_url ? (
                  <Button asChild variant="outline" size="sm">
                    <a href={t.file_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${t.title} in a new tab`}>
                      <ExternalLink /> Open
                    </a>
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
