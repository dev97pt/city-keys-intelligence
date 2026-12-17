import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PageEmpty, PageError, PageSpinner } from "@/components/dashboard/PageStates";
import { DeleteButton } from "./DeleteButton";

type Template = Tables<"resources">;
const EMPTY = { id: "", title: "", description: "", file_url: "", file_path: "", is_published: true };
const MAX_BYTES = 20 * 1024 * 1024;

export default function AdminTemplates() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const { data: templates, isPending, isError, refetch } = useQuery({
    queryKey: ["admin-templates"],
    queryFn: async () => {
      const { data, error } = await supabase.from("resources").select("*").order("title");
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-templates"] });
    queryClient.invalidateQueries({ queryKey: ["templates"] });
  };

  const open = (t?: Template) => {
    setForm(t ? { id: t.id, title: t.title, description: t.description ?? "", file_url: t.file_url ?? "", file_path: t.file_path ?? "", is_published: t.is_published } : EMPTY);
    setFile(null);
    setError("");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const link = form.file_url.trim();
    if (!form.title.trim()) return setError("Add a title.");
    if (!file && !form.file_path && !link) return setError("Upload a file or add a link, so members have something to open.");
    if (link && !/^https?:\/\//i.test(link)) return setError("The link must start with https://");
    if (file && file.size > MAX_BYTES) return setError("Files can be up to 20 MB.");

    setSaving(true);
    setError("");
    let uploaded = "";
    try {
      if (file) {
        uploaded = `${crypto.randomUUID()}/${file.name.replace(/[^\w.-]+/g, "-")}`;
        const { error } = await supabase.storage.from("templates").upload(uploaded, file, { contentType: file.type || undefined });
        if (error) throw error;
      }
      const row = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        file_url: link || null,
        file_path: uploaded || form.file_path || null,
        is_published: form.is_published,
      };
      const { error } = form.id
        ? await supabase.from("resources").update(row).eq("id", form.id)
        : await supabase.from("resources").insert({ ...row, category: "template" });
      if (error) throw error;
      if (uploaded && form.file_path) await supabase.storage.from("templates").remove([form.file_path]);
      toast.success(form.id ? "Template updated" : "Template added");
      setForm(null);
      refresh();
    } catch (err) {
      console.error(err);
      if (uploaded) await supabase.storage.from("templates").remove([uploaded]);
      setError("The template couldn't be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (t: Template) => {
    const { error } = await supabase.from("resources").delete().eq("id", t.id);
    if (error) return toast.error("The template couldn't be deleted. Please try again.");
    if (t.file_path) await supabase.storage.from("templates").remove([t.file_path]);
    toast.success("Template deleted");
    refresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-serif text-xl font-semibold text-foreground">Templates</h2>
        <Button size="sm" onClick={() => open()}><Plus /> Add template</Button>
      </div>

      {isPending ? <PageSpinner /> : isError ? (
        <PageError text="Templates couldn't be loaded." onRetry={() => refetch()} />
      ) : templates.length === 0 ? (
        <PageEmpty icon={FileText} text="No templates yet. Add the first one." />
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
          {templates.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{t.title}</p>
                <p className="truncate text-xs text-muted-foreground">{t.is_published ? "Visible to members" : "Hidden"}{t.description ? `, ${t.description}` : ""}</p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Edit ${t.title}`} onClick={() => open(t)}><Pencil /></Button>
              <DeleteButton kind="template" name={t.title} onDelete={() => remove(t)} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!form} onOpenChange={(o) => !o && !saving && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit template" : "Add template"}</DialogTitle>
            <DialogDescription>Members see the title, the short text and a button to get the file.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={save} noValidate className="space-y-4">
              <div>
                <Label htmlFor="tpl-title">Title</Label>
                <Input id="tpl-title" className="mt-1.5" maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="tpl-desc">Short text</Label>
                <Textarea id="tpl-desc" className="mt-1.5" rows={3} maxLength={300} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="tpl-file">File (up to 20 MB)</Label>
                <Input id="tpl-file" type="file" className="mt-1.5" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                {form.file_path && <p className="mt-1.5 break-all text-xs text-muted-foreground">{file ? "Replaces" : "Current file:"} {form.file_path.split("/").pop()}</p>}
              </div>
              <div>
                <Label htmlFor="tpl-link">Or a link (used when there's no file)</Label>
                <Input id="tpl-link" type="url" className="mt-1.5" placeholder="https://" value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} />
              </div>
              <div className="flex items-center gap-3">
                <Switch id="tpl-pub" checked={form.is_published} onCheckedChange={(v) => setForm({ ...form, is_published: v })} />
                <Label htmlFor="tpl-pub">Visible to members</Label>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={saving} className="w-full">{saving && <Loader2 className="animate-spin" />} {saving ? "Saving…" : "Save template"}</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
