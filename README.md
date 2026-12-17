# Keys to the City (KTTC)

Membership platform for internationals building a life in Portugal.

Vite, React, TypeScript, Tailwind and shadcn/ui on the front end. Supabase for accounts, data, files and functions. Hosted on Vercel.

## Run it locally

Needs Node.js 22 or later.

```sh
npm ci
npm run dev     # http://localhost:8080/KTTC/
npm test
npm run build
```

`.env` holds the Supabase URL and publishable key. Both are public values. Never put secret keys in it.

## Deploy

- **Website:** Vercel publishes every push to `main`. Other branches get a preview link.
- **Database:** `supabase link --project-ref pfosviuwssonofetgxnd`, then `supabase db push --remote`.
- **Functions:** `supabase functions deploy <name> --use-api --remote`

## Function secrets

Set these in the Supabase dashboard under Edge Functions > Secrets.

| Secret | Used by | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | `ai-chat` | AI assistant (Claude) |
| `RESEND_API_KEY` | `partner-enquiry`, `application-received` | Emails the team about enquiries and new applications |
| `ENQUIRY_FROM_EMAIL` | `partner-enquiry`, `application-received` | Sender. Currently `onboarding@resend.dev`, which only delivers to the Resend account owner. Other recipients need a verified domain |
| `SMTP_PASSWORD` | `member-approved` | Password of the `services@kingsncompany.com` mailbox. Sends the approval email to new members |
| `ENQUIRY_TO_EMAIL` | `partner-enquiry`, `application-received` | Optional. Defaults to `services@kingsncompany.com` |

Enquiries are always saved and shown in Admin Panel > Partner Enquiries, even if email isn't set up.

`create-checkout` and `stripe-webhook` are not deployed. Before using them, make the webhook verify Stripe's signature and add course support to checkout.

## Switches

`src/config/site.ts` holds the Property Ownership Tours link and `NEIGHBORHOOD_INTEL_ENABLED`. Set it to `true` to bring Neighborhood Intel back everywhere. `AI_ASSISTANT_ENABLED` does the same for the AI assistant; set `ANTHROPIC_API_KEY` first.

## Web address

The app is served at `https://www.kingsncompany.com/KTTC`. The Kings 'n Company website (a separate project) forwards `/KTTC` to this project on Vercel; see `vercel.json` in both.

- `base` in `vite.config.ts` sets the folder. Use React Router links, and `appUrl()` from `src/config/site.ts` for full addresses, instead of starting a path with `/`.
- The old address, `city-keys-intelligence.vercel.app`, forwards to the new one, except for `/KTTC`, which the company website needs.
