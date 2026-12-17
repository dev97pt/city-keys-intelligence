import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { FileText, MapPin, Calculator, Check, ArrowRight, Compass, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { NEIGHBORHOOD_INTEL_ENABLED, TOURS_URL } from "@/config/site";

interface Profile {
  full_name: string | null;
  relocation_stage: string | null;
  main_goal: string | null;
  onboarding_completed: boolean;
  target_city_id: string | null;
}

type Rec = { id: string; title: string; to: string; kind: string };

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [cityName, setCityName] = useState<string | null>(null);
  const [recs, setRecs] = useState<Rec[]>([]);
  const [steps, setSteps] = useState({ papers: false, shortlist: false, partner: false });

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: p } = await supabase
        .from("profiles")
        .select("full_name, relocation_stage, main_goal, onboarding_completed, target_city_id")
        .eq("id", user.id)
        .single();
      setProfile(p);

      const cityId = p?.target_city_id;
      if (cityId) {
        const { data: city } = await supabase.from("cities").select("name").eq("id", cityId).maybeSingle();
        setCityName(city?.name ?? null);
      }

      let papersQ = supabase.from("city_papers").select("id, title").eq("is_published", true).limit(2);
      if (cityId) papersQ = papersQ.eq("city_id", cityId);
      const [{ data: papers }, { data: hoods }, { count: shortCount }, { count: enquiryCount }] = await Promise.all([
        papersQ,
        NEIGHBORHOOD_INTEL_ENABLED ? supabase.from("neighborhoods").select("id, name").limit(2) : Promise.resolve({ data: [] }),
        supabase.from("user_shortlists").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("partner_enquiries").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      ]);
      setRecs([
        ...(papers ?? []).map((x: any) => ({ id: x.id, title: x.title, to: `/dashboard/city-papers/${x.id}`, kind: "City Paper" })),
        ...(hoods ?? []).map((x: any) => ({ id: x.id, title: x.name, to: `/dashboard/neighborhood-intel/${x.id}`, kind: "Neighborhood" })),
      ]);
      setSteps({ papers: (papers?.length ?? 0) > 0, shortlist: (shortCount ?? 0) > 0, partner: (enquiryCount ?? 0) > 0 });
    })();
  }, [user]);

  const progress = [
    { label: "Profile set up", done: !!profile?.onboarding_completed, to: "/dashboard/settings" },
    { label: "Research your city", done: steps.papers, to: "/dashboard/city-papers" },
    ...(NEIGHBORHOOD_INTEL_ENABLED ? [{ label: "Shortlist neighborhoods", done: steps.shortlist, to: "/dashboard/neighborhood-intel" }] : []),
    { label: "Ask for a partner introduction", done: steps.partner, to: "/dashboard/partners" },
  ];
  const nextStep = progress.find((s) => !s.done);
  const doneCount = progress.filter((s) => s.done).length;
  const firstName = profile?.full_name?.trim().split(/\s+/)[0];

  const quickLinks = [
    { title: "City Papers", desc: "Guides for your target city", icon: FileText, url: "/dashboard/city-papers" },
    ...(NEIGHBORHOOD_INTEL_ENABLED ? [{ title: "Neighborhood Intel", desc: "Investment data & scores", icon: MapPin, url: "/dashboard/neighborhood-intel" }] : []),
    { title: "Deal Calculators", desc: "Analyze property deals", icon: Calculator, url: "/dashboard/calculators" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-xs uppercase tracking-[0.18em] text-primary">Your dashboard</p>
        <h1 className="mt-2 text-balance font-serif text-3xl font-semibold text-foreground sm:text-4xl">
          Welcome back{firstName ? `, ${firstName}` : ""}
        </h1>
        {(cityName || profile?.relocation_stage || profile?.main_goal) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {cityName && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs text-primary">
                <MapPin className="h-3 w-3" aria-hidden="true" /> {cityName}
              </span>
            )}
            {profile?.relocation_stage && <span className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground">{profile.relocation_stage}</span>}
            {profile?.main_goal && <span className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground">{profile.main_goal}</span>}
          </div>
        )}
      </header>

      <section aria-labelledby="journey" className="relative overflow-hidden rounded-xl border border-border bg-card p-6 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="journey" className="font-serif text-xl font-semibold text-foreground">Your journey</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {doneCount} of {progress.length} steps done
            </p>
          </div>
          <span className="font-mono text-sm text-primary">{Math.round((doneCount / progress.length) * 100)}%</span>
        </div>
        <div
          className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-label="Journey progress"
          aria-valuemin={0}
          aria-valuemax={progress.length}
          aria-valuenow={doneCount}
        >
          <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${(doneCount / progress.length) * 100}%` }} />
        </div>

        <ol className="relative mt-6 grid gap-2 sm:grid-flow-col sm:auto-cols-fr sm:gap-3">
          {progress.map((s, i) => (
            <li key={s.label}>
              <Link
                to={s.to}
                className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:border-primary/40 ${
                  s === nextStep ? "border-primary/40 bg-primary/5" : "border-border"
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                    s.done ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                  }`}
                >
                  {s.done ? <Check className="h-3.5 w-3.5" aria-label="Done" /> : i + 1}
                </span>
                <span className={s.done ? "text-foreground" : "text-muted-foreground"}>{s.label}</span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="relative mt-6">
          {nextStep ? (
            <Button asChild className="h-auto min-h-11 gap-2 whitespace-normal py-2.5 text-left">
              <Link to={nextStep.to}>
                Next step: {nextStep.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          ) : (
            <p className="text-sm text-foreground">
              All steps done. When you're ready to see homes in person,{" "}
              <a href={TOURS_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                book a Property Ownership Tour
              </a>
              .
            </p>
          )}
        </div>
      </section>

      {recs.length > 0 && (
        <div>
          <h2 className="font-serif text-xl font-semibold text-foreground">Recommended for you{cityName ? ` in ${cityName}` : ""}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {recs.map((r) => (
              <Link key={r.kind + r.id} to={r.to} className="group flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/30">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-widest text-primary">{r.kind}</p>
                  <p className="mt-1 truncate text-sm text-foreground">{r.title}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {quickLinks.map((l) => (
          <Link key={l.title} to={l.url} className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <l.icon className="h-6 w-6 text-primary" />
            <h3 className="mt-3 font-serif text-lg font-semibold text-foreground">{l.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{l.desc}</p>
          </Link>
        ))}
        <a href={TOURS_URL} target="_blank" rel="noopener noreferrer" className="group rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <div className="flex items-start justify-between">
            <Compass className="h-6 w-6 text-primary" />
            <ExternalLink className="h-4 w-4 text-muted-foreground" aria-hidden />
          </div>
          <h3 className="mt-3 font-serif text-lg font-semibold text-foreground">Property Ownership Tours</h3>
          <p className="mt-1 text-xs text-muted-foreground">See homes in person, opens in a new tab</p>
        </a>
      </div>
    </div>
  );
}
