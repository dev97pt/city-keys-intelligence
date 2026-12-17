import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { TextReveal, FadeUp } from "./ScrollReveal";

export function HeroSection() {
  return (
    <section className="relative flex min-h-svh items-center justify-center px-6 pb-12 pt-24">
      {/* Cinematic background image container */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Background image with fade-in and slow zoom animation */}
        <motion.img
          src={`${import.meta.env.BASE_URL}hero-bg.jpg`}
          alt="Luxury penthouse view over Tagus River at sunset"
          className="h-full w-full object-cover object-center"
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: [1.05, 1, 1.05] }}
          transition={{
            opacity: { duration: 1.8, ease: "easeOut" },
            scale: {
              duration: 35,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }}
        />

        {/* Warm cinematic base overlay (subtle top/bottom linear gradient to blend with navbar and next section) */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/65" />

        {/* Radial gradient: dark center (58%) for text readability, clear mid-section (30%) for view visibility, and soft vignette (55%) at the edges */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(12,10,8,0.58)_0%,rgba(12,10,8,0.3)_50%,rgba(12,10,8,0.55)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl text-center">
        <TextReveal
          as="h1"
          className="font-serif text-5xl font-semibold leading-tight tracking-tight text-foreground sm:text-6xl md:text-7xl lg:text-8xl"
        >
          {["From Arrival", "to Ownership"]}
        </TextReveal>

        <FadeUp delay={0.4}>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-foreground/90 sm:text-xl">
            The insider platform for internationals building life abroad.
          </p>
        </FadeUp>

        {/* Founder quote card */}
        <FadeUp delay={0.55}>
          <div className="mx-auto mt-10 max-w-xl rounded-lg border border-border/50 bg-card/60 p-6 backdrop-blur-sm">
            <p className="text-pretty text-sm italic text-foreground/85 leading-relaxed">
              “I'd rather crush your dreams now than watch you lose 100K later. This platform gives you the truth, the tools, and the team to build roots the right way.”
            </p>
            <p className="mt-3 text-xs font-medium text-primary">
              Ismael GQ, Founder
            </p>
          </div>
        </FadeUp>

        {/* CTAs */}
        <FadeUp delay={0.7}>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="text-base">
              <Link to="/signup">Apply for Membership</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-foreground/30 text-base text-foreground">
              <a href="#experiences">See Experiences</a>
            </Button>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
