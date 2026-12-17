# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Internationals building a life in Portugal. Two stages carry equal weight; neither takes priority (confirmed):

- **Planning the move:** still abroad, researching relocation, cities and costs, often with property in mind later.
- **Already in Portugal:** the basics (NIF, bank account) are done, but property, investment and building still feel unclear.

Onboarding records each member's stage (Researching, Moving in 6–12 months, Already abroad, Buying property soon), main goal (Buy property, Invest internationally, Relocate lifestyle, Start a business), target country and target city.

The founder's published story says 80% of his clients are of African descent, and that he works from shared experience of moving and starting over.

Secondary users: admins, who approve members, answer partner enquiries, and manage courses, city papers, templates and tips.

## Product Purpose

Take internationals "From Arrival to Ownership": replace conflicting advice and expensive trial and error with a clear roadmap, real numbers, vetted professionals and a community on the same journey.

In the app, member progress is tracked as: set up profile, research your city, ask for a partner introduction. No business success metric has been defined.

## Positioning

One vetted membership combining guides, deal math, community, vetted professionals and in-person experiences, led by a founder who worked Portuguese real estate from the hardest properties up and tells people when they are not ready. The stated promise is "the truth, the tools, and the team".

## Operating Context

- **Access:** vetted membership (confirmed). People sign up, see "Application Under Review", and get in after manual approval, stated as usually 24–48 hours. Admins go to the admin panel; approved members go to the dashboard.
- **Public:** landing page and `/explore` country and city pages, which lead to signup.
- **Member:** dashboard, courses and webinars, City Papers, partner enquiry form, templates, tips, community, deal calculator, AI assistant, settings. Experiences links out to the Property Ownership Tours website.
- **Admin:** admin panel and course management.
- **Offline:** city experiences, private retreats and strategy sessions.

## Capabilities and Constraints

- React, Vite, TypeScript, Tailwind and shadcn/ui; Supabase for auth, data and functions; Claude API for the assistant; Resend for partner enquiry emails. Hosted on Vercel. Stripe code exists but is not deployed.
- Geographic focus is Portugal: Lisbon, Porto and Algarve. The data model supports more countries; inactive ones show as "Coming Soon".
- The deal calculator and AI assistant give estimates and general guidance on property, tax and visas. Results depend on the user's assumptions.
- **Partners:** members fill in an enquiry form; Ismael makes the introductions. There is no searchable directory.
- **Templates and Tips:** live sections, filled by admins. The landing page marks them "Launching soon" until they have content.
- **AI assistant:** switched off for now with `AI_ASSISTANT_ENABLED` in `src/config/site.ts`, until the Claude API key is added. Do not mention it in copy while it is off.
- **Neighborhood Intel:** switched off for now with `NEIGHBORHOOD_INTEL_ENABLED` in `src/config/site.ts`. Do not mention it in copy while it is off.
- **Experiences:** Property Ownership Tours, private or group, in Portugal and Cabo Verde, booked at https://www.kingsncompany.com/POT. The unused `HowItWorksSection.tsx` still describes the older Explorer and Builder trips; do not reuse it.

Terminology: City Papers, Property Ownership Tours, Partners, Templates, Tips, Deal Calculator.

### Open decisions

- Membership price, and whether the retired "Navigator" offer name returns.
- How partner services and discounts are delivered through introductions.

## Brand Commitments

- Name: **Keys to the City**, shortened to **KTTC**. "A Kings 'n Company initiative."
- Founder and public voice: Ismael Gomes Queta, also credited as Ismael GQ.
- Tagline in use: "From Arrival to Ownership".
- Voice in existing copy: direct, candid, first-person when the founder speaks. Example: "I'd rather crush your dreams now than watch you lose 100K later."
- Existing assets: `src/assets/knc-logo-gold.png` (used on City Papers), `src/assets/ismael-founder.png`, `public/hero-bg.jpg`.

## Evidence on Hand

Confirmed and safe to reuse:

- 50+ vetted professionals, and 10–20% off partner services. Do not imply there is an in-app directory.

Unverified; do not reuse or build on until confirmed:

- Testimonials from Marcus J., Amara T. and James K., and their five-star ratings. They exist only in the unused `TestimonialsSection.tsx`; the landing page does not show them.
- "200+ internationals" membership claim.
- "20+ on-demand webinars".
- The "Most Popular" label on Builder (also only in the unused `HowItWorksSection.tsx`).

No case studies, press or outcome data were found in the repository. Do not invent them.

## Product Principles

1. **Truth before encouragement.** Show real costs, risks and "not yet" answers plainly.
2. **Serve both stages.** Planning a move and buying after arrival get equal weight; use the member's recorded stage and city to make things relevant.
3. **Always show the next step.** Every surface should move someone along the path from arrival to ownership.
4. **Promise only what exists.** Copy must match the real access model and launched features.
5. **Vetting is part of the value.** Explain approval clearly, including what happens next and how long it takes.

## Accessibility & Inclusion

No formal standard has been set. Members come from many countries, and the interface is currently English only.
