import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { PageEmpty, PageError, PageSpinner } from "@/components/dashboard/PageStates";

export default function AdminPartnerEnquiries() {
  const queryClient = useQueryClient();
  const { data: enquiries, isPending, isError, refetch } = useQuery({
    queryKey: ["admin-enquiries"],
    queryFn: async () => {
      const { data, error } = await supabase.from("partner_enquiries").select("*")
        .order("handled").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      return data;
    },
  });

  const setHandled = async (id: string, handled: boolean) => {
    const { error } = await supabase.from("partner_enquiries").update({ handled }).eq("id", id);
    if (error) return toast.error("That couldn't be updated. Please try again.");
    queryClient.invalidateQueries({ queryKey: ["admin-enquiries"] });
  };

  return (
    <div>
      <h2 className="font-serif text-xl font-semibold text-foreground">Partner Enquiries</h2>
      {isPending ? <PageSpinner /> : isError ? (
        <PageError text="Enquiries couldn't be loaded." onRetry={() => refetch()} />
      ) : enquiries.length === 0 ? (
        <PageEmpty icon={Inbox} text="No enquiries yet." />
      ) : (
        <ul className="mt-4 space-y-3">
          {enquiries.map((q) => (
            <li key={q.id} className={`rounded-lg border border-border bg-card p-5 ${q.handled ? "opacity-70" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{q.professional_other ? `Other: ${q.professional_other}` : q.professional_type}</p>
                  <p className="mt-1 break-words text-sm text-muted-foreground">
                    {q.full_name}, <a className="text-primary hover:underline" href={`mailto:${q.email}`}>{q.email}</a>{q.phone ? `, ${q.phone}` : ""}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setHandled(q.id, !q.handled)}>{q.handled ? "Reopen" : "Mark as handled"}</Button>
              </div>
              <p className="mt-3 text-sm text-foreground/80">{q.stage}. {q.timeline}.</p>
              {q.notes && <p className="mt-2 max-w-prose whitespace-pre-line break-words text-sm text-foreground/80">{q.notes}</p>}
              <p className="mt-3 text-xs text-muted-foreground">
                {new Date(q.created_at).toLocaleString()}{q.email_sent ? "" : ". Email notification was not sent."}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
