import { useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { PROFESSIONALS, STAGES, TIMELINES } from "@/config/partnerEnquiry";
import { functionErrorMessage } from "@/lib/functionError";

const EMPTY = { professional_type: "", professional_other: "", stage: "", timeline: "", notes: "", phone: "" };
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form, string>>;

function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.professional_type) e.professional_type = "Choose the type of professional you need.";
  if (f.professional_type === "Other" && !f.professional_other.trim()) e.professional_other = "Tell us which professional or service you need.";
  if (!f.stage) e.stage = "Choose where you are in the process.";
  if (!f.timeline) e.timeline = "Choose how soon you need help.";
  return e;
}

interface ChoiceProps {
  name: keyof Form;
  legend: string;
  options: string[];
  value: string;
  error?: string;
  columns?: boolean;
  onChange: (v: string) => void;
}

function Choice({ name, legend, options, value, error, columns, onChange }: ChoiceProps) {
  return (
    <div id={`field-${name}`} tabIndex={-1} className="focus:outline-none">
      <p id={`${name}-label`} className="font-serif text-lg font-semibold text-foreground">{legend}</p>
      <RadioGroup
        value={value}
        onValueChange={onChange}
        aria-labelledby={`${name}-label`}
        aria-describedby={error ? `${name}-error` : undefined}
        aria-invalid={!!error}
        className={`mt-3 gap-2 ${columns ? "sm:grid-cols-2" : ""}`}
      >
        {options.map((o) => (
          <Label
            key={o}
            htmlFor={`${name}-${o}`}
            className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-4 py-2.5 text-sm font-normal leading-snug transition-colors ${
              value === o ? "border-primary bg-primary/10 text-foreground" : "border-border text-foreground/80 hover:bg-secondary"
            }`}
          >
            <RadioGroupItem id={`${name}-${o}`} value={o} /> {o}
          </Label>
        ))}
      </RadioGroup>
      {error && <p id={`${name}-error`} className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}

export default function Partners() {
  const { user } = useAuth();
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const set = (key: keyof Form) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const found = validate(form);
    setErrors(found);
    setSubmitError("");
    const first = Object.keys(found)[0];
    if (first) {
      const el = document.getElementById(`field-${first}`);
      el?.scrollIntoView({ block: "center" });
      el?.focus({ preventScroll: true });
      return;
    }
    setSending(true);
    const { error } = await supabase.functions.invoke("partner-enquiry", { body: form });
    setSending(false);
    if (error) {
      setSubmitError(await functionErrorMessage(error, "We couldn't send your request. Check your connection and try again."));
      return;
    }
    setSent(true);
    setForm(EMPTY);
    requestAnimationFrame(() => topRef.current?.focus());
  };

  if (sent) {
    return (
      <div ref={topRef} tabIndex={-1} className="mx-auto max-w-xl py-16 text-center focus:outline-none">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-foreground">Request received</h1>
        <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
          We'll look at what you need and reply to {user?.email} about the right partner.
        </p>
        <Button variant="outline" className="mt-8" onClick={() => setSent(false)}>Send another request</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-serif text-3xl font-semibold text-foreground">Find a Partner</h1>
      <p className="mt-2 max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">
        Tell us who you need and we'll introduce you to a professional we trust.
      </p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-10">
        <div className="space-y-4">
          <Choice name="professional_type" legend="What type of professional are you looking for?" options={PROFESSIONALS} columns
            value={form.professional_type} error={errors.professional_type} onChange={set("professional_type")} />
          {form.professional_type === "Other" && (
            <div>
              <Label htmlFor="field-professional_other">Which professional or service?</Label>
              <Input id="field-professional_other" className="mt-1.5" maxLength={200} value={form.professional_other}
                onChange={(e) => set("professional_other")(e.target.value)} aria-invalid={!!errors.professional_other}
                aria-describedby={errors.professional_other ? "other-error" : undefined} />
              {errors.professional_other && <p id="other-error" className="mt-2 text-sm text-destructive">{errors.professional_other}</p>}
            </div>
          )}
        </div>
        <Choice name="stage" legend="Where are you in the process?" options={STAGES}
          value={form.stage} error={errors.stage} onChange={set("stage")} />
        <Choice name="timeline" legend="How soon do you need assistance?" options={TIMELINES}
          value={form.timeline} error={errors.timeline} onChange={set("timeline")} />
        <div>
          <Label htmlFor="notes" className="font-serif text-lg font-semibold">Additional notes (optional)</Label>
          <p id="notes-hint" className="mt-1 text-sm text-muted-foreground">Your situation, requirements or any specific requests.</p>
          <Textarea id="notes" aria-describedby="notes-hint" className="mt-3" rows={5} maxLength={4000}
            value={form.notes} onChange={(e) => set("notes")(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input id="phone" type="tel" autoComplete="tel" className="mt-1.5 sm:max-w-xs" maxLength={40}
            value={form.phone} onChange={(e) => set("phone")(e.target.value)} />
          <p className="mt-2 text-sm text-muted-foreground">We'll also share your name and {user?.email} with our team so we can reply.</p>
        </div>

        {submitError && (
          <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground">{submitError}</p>
        )}
        <Button type="submit" size="lg" disabled={sending}>
          {sending && <Loader2 className="animate-spin" />} {sending ? "Sending…" : "Request an Introduction"}
        </Button>
      </form>
    </div>
  );
}
