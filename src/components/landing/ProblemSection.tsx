import { TextReveal, FadeUp } from "./ScrollReveal";

export function ProblemSection() {
  return (
    <section id="challenge" className="scroll-mt-20 px-6 py-24">
      <div className="mx-auto max-w-4xl text-center">
        <TextReveal
          as="h2"
          className="font-serif text-4xl font-semibold text-foreground sm:text-5xl"
        >
          {["You've Decided on Portugal.", "Now What?"]}
        </TextReveal>

        <FadeUp delay={0.2}>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-muted-foreground leading-relaxed">
            Maybe you're still planning the move. Maybe the NIF and bank account are already sorted. Either way, the big decisions about property, investment, and building still feel unclear.
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
