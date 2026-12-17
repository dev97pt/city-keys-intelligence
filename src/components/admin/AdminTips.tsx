import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Lightbulb, Loader2, Pencil, Plus } from "lucide-react";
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
import { parseTags } from "@/lib/tags";
import { DeleteButton } from "./DeleteButton";

type Tip = Tables<"tips">;
const EMPTY = { id: "", title: "", body: "", tags: "", is_published: true };
const SUGGESTED = ["Lifestyle", "Housing", "Transportation", "Legal & Documentation", "Finance", "General Information"];

export default function AdminTips() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const { data: tips, isPending, isError, refetch } = useQuery({
    queryKey: ["admin-tips"],
    queryFn: async () => {
      const { data, error } = await supabase.from("tips").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-tips"] });
    queryClient.invalidateQueries({ queryKey: ["tips"] });
  };

  const open = (t?: Tip) => {
    setForm(t ? { id: t.id, title: t.title, body: t.body, tags: t.tags.join(", "), is_published: t.is_published } : EMPTY);
    setError("");
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim() || !form.body.trim()) return setError("Add a title and some text.");
    setSaving(true);
    setError("");
    const row = { title: form.title.trim(), body: form.body.trim(), tags: parseTags(form.tags), is_published: form.is_published };
    const { error } = form.id
      ? await supabase.from("tips").update(row).eq("id", form.id)
      : await supabase.from("tips").insert(row);
    setSaving(false);
    if (error) return setError("The tip couldn't be saved. Please try again.");
    toast.success(form.id ? "Tip updated" : "Tip added");
    setForm(null);
    refresh();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("tips").delete().eq("id", id);
    if (error) return toast.error("The tip couldn't be deleted. Please try again.");
    toast.success("Tip deleted");
    refresh();
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-serif text-xl font-semibold text-foreground">Tips</h2>
        <Button size="sm" onClick={() => open()}><Plus /> Add tip</Button>
      </div>

      {isPending ? <PageSpinner /> : isError ? (
        <PageError text="Tips couldn't be loaded." onRetry={() => refetch()} />
      ) : tips.length === 0 ? (
        <PageEmpty icon={Lightbulb} text="No tips yet. Add the first one." />
      ) : (
        <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-card">
          {tips.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{t.title}</p>
                <p className="truncate text-xs text-muted-foreground">{[t.is_published ? "Visible to members" : "Hidden", ...t.tags].join(", ")}</p>
              </div>
              <Button variant="ghost" size="icon" aria-label={`Edit ${t.title}`} onClick={() => open(t)}><Pencil /></Button>
              <DeleteButton kind="tip" name={t.title} onDelete={() => remove(t.id)} />
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!form} onOpenChange={(o) => !o && !saving && setForm(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form?.id ? "Edit tip" : "Add tip"}</DialogTitle>
            <DialogDescription>Keep it short: one useful idea per tip.</DialogDescription>
          </DialogHeader>
          {form && (
            <form onSubmit={save} noValidate className="space-y-4">
              <div>
                <Label htmlFor="tip-title">Title</Label>
                <Input id="tip-title" className="mt-1.5" maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="tip-body">Text</Label>
                <Textarea id="tip-body" className="mt-1.5" rows={6} maxLength={2000} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
              </div>
              <div>
                <Label htmlFor="tip-tags">Tags, separated by commas</Label>
                <Input id="tip-tags" className="mt-1.5" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGGESTED.map((s) => (
                    <button key={s} type="button" onClick={() => setForm({ ...form, tags: parseTags(`${form.tags},${s}`).join(", ") })}
                      className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground">Add {s}</button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Switch id="tip-pub" checked={form.is_published} onCheckedChange={(v) => setForm({ ...form, is_published: v })} />
                <Label htmlFor="tip-pub">Visible to members</Label>
              </div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={saving} className="w-full">{saving && <Loader2 className="animate-spin" />} {saving ? "Saving…" : "Save tip"}</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
