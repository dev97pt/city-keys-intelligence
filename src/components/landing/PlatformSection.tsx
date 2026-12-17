import { FileText, Video, Users, Calculator, CheckSquare, MapPin, Percent, Handshake, Lightbulb, type LucideIcon } from "lucide-react";
import { NEIGHBORHOOD_INTEL_ENABLED } from "@/config/site";
import { TextReveal, FadeUp } from "./ScrollReveal";

const features: { icon: LucideIcon; title: string; desc: string; soon?: boolean }[] = [
  { icon: FileText, title: "City Papers", desc: "Step-by-step guides for Lisbon, Porto, and Algarve. First 90 days, neighborhood deep-dives, integration essentials." },
  { icon: Video, title: "Webinar Library", desc: "On-demand webinars on NIF setup, tax residency, property buying, market analysis, renovation costs, and more." },
  { icon: Handshake, title: "Partner Introductions", desc: "Tell us who you need and we introduce you to someone from our network of 50+ vetted professionals." },
  { icon: Users, title: "Community", desc: "Monthly calls, WhatsApp groups, networking events. Connect with other internationals building abroad." },
  { icon: Calculator, title: "Deal Calculators", desc: "Estimate the full cost of a property: purchase taxes, renovation, and running costs, plus yield and cash flow." },
  { icon: CheckSquare, title: "Templates & Checklists", soon: true, desc: "Moving checklists, document templates, negotiation scripts, renovation budgets." },
  { icon: Lightbulb, title: "Tips", soon: true, desc: "Short, practical advice on housing, transport, paperwork, money, and daily life." },
  ...(NEIGHBORHOOD_INTEL_ENABLED ? [{ icon: MapPin, title: "Neighborhood Intel", desc: "Insider info on where to live: price trends, lifestyle fit, transport, schools." }] : []),
  { icon: Percent, title: "Exclusive Discounts", desc: "Save 10–20% on partner services. Language courses, legal fees, moving." },
];

export function PlatformSection() {
  return (
    <section id="platform" className="scroll-mt-20 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <TextReveal
            as="h2"
            className="font-serif text-4xl font-semibold text-foreground sm:text-5xl"
          >
            Inside the Platform
          </TextReveal>
          <FadeUp delay={0.15}>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Guides, numbers, and people to take you from arrival to ownership.
            </p>
          </FadeUp>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <FadeUp key={f.title} delay={i * 0.06}>
              <div className="flex h-full flex-col rounded-lg border border-primary/20 bg-panel p-6">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/20">
                    <f.icon className="h-6 w-6 text-primary" />
                  </div>
                  {f.soon && (
                    <span className="whitespace-nowrap rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs text-primary">
                      Launching soon
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-lg font-bold text-primary">{f.title}</h3>
                <p className="mt-2 flex-1 text-pretty text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
