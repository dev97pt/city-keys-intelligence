import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { TOURS_URL } from "@/config/site";
import { TextReveal, FadeUp } from "./ScrollReveal";
import { Compass, ExternalLink, Plane } from "lucide-react";

export function CTASection() {
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-4xl text-center">
        <TextReveal
          as="h2"
          className="font-serif text-4xl font-semibold text-primary sm:text-5xl"
        >
          {["Ready to Stop Floating", "and Start Building?"]}
        </TextReveal>
        <FadeUp delay={0.2}>
          <p className="mt-6 text-pretty text-muted-foreground">
            Whether you're planning the move or already living in Portugal, there are two ways to start.
          </p>
        </FadeUp>

        <FadeUp delay={0.3}>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {/* Become a Member */}
            <div
              className="flex flex-col items-center rounded-xl border border-border/30 bg-panel p-8 sm:p-10"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/20">
                <Compass className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary">Become a Member</h3>
              <p className="mt-3 flex-1 text-pretty text-sm text-muted-foreground leading-relaxed">
                Get the guides, webinars, deal calculator, and community. We review every application, usually within 24–48 hours.
              </p>
              <Button asChild size="lg" className="mt-6">
                <Link to="/signup">Apply for Membership</Link>
              </Button>
            </div>

            {/* See It in Person */}
            <div
              id="experiences"
              className="scroll-mt-24 flex flex-col items-center rounded-xl border border-primary/30 bg-panel p-8 sm:p-10"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/20">
                <Plane className="h-7 w-7 text-primary" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary">See It in Person</h3>
              <p className="mt-3 flex-1 text-pretty text-sm text-muted-foreground leading-relaxed">
                Take a Property Ownership Tour of Portugal or Cabo Verde, privately or with a small group, and see homes before you decide.
              </p>
              <Button asChild size="lg" variant="outline" className="mt-6 border-primary bg-transparent text-primary hover:bg-primary/10 hover:text-primary">
                <a href={TOURS_URL} target="_blank" rel="noopener noreferrer">
                  See Tours and Dates <ExternalLink aria-hidden /><span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            </div>
          </div>
        </FadeUp>

        <FadeUp delay={0.5}>
          <p className="mt-10 text-sm italic text-muted-foreground">
            "You already made the hard move. Now let me help you do the smart part."
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
