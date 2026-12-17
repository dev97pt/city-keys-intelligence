import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { appUrl } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type Provider = "google" | "apple";

const PROVIDERS: { id: Provider; name: string; icon: JSX.Element }[] = [
  {
    id: "google",
    name: "Google",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81Z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96h-4v3.1A12 12 0 0 0 12 24Z" />
        <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1h-4a12 12 0 0 0 0 10.76l4-3.1Z" />
        <path fill="#EA4335" d="M12 4.77c1.76 0 3.35.6 4.6 1.8l3.43-3.43A11.97 11.97 0 0 0 1.27 6.62l4 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
      </svg>
    ),
  },
  {
    id: "apple",
    name: "Apple",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
        <path d="M17.05 12.54c-.03-2.75 2.24-4.07 2.34-4.13-1.28-1.87-3.27-2.12-3.97-2.15-1.69-.17-3.3 1-4.16 1-.86 0-2.18-.98-3.59-.95-1.84.03-3.54 1.07-4.49 2.72-1.92 3.32-.49 8.24 1.38 10.94.91 1.32 2 2.8 3.43 2.75 1.38-.06 1.9-.89 3.56-.89 1.66 0 2.13.89 3.59.86 1.48-.03 2.42-1.34 3.32-2.67 1.05-1.53 1.48-3.01 1.5-3.09-.03-.01-2.88-1.1-2.91-4.39ZM14.32 4.47c.76-.92 1.27-2.2 1.13-3.47-1.09.04-2.41.73-3.2 1.65-.7.81-1.32 2.11-1.15 3.36 1.22.09 2.46-.62 3.22-1.54Z" />
      </svg>
    ),
  },
];

/** Asks Supabase which providers are switched on, so a button never leads to an error. */
async function enabledProviders(): Promise<Record<string, boolean>> {
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, {
    headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
  });
  if (!response.ok) throw new Error(`auth settings: ${response.status}`);
  return (await response.json()).external;
}

/** "Continue with Google / Apple" buttons. Shows nothing until one is switched on in Supabase. */
export function SocialSignIn() {
  const { data: enabled } = useQuery({ queryKey: ["auth-providers"], queryFn: enabledProviders, staleTime: Infinity });
  const [pending, setPending] = useState<Provider | null>(null);
  const { toast } = useToast();

  const providers = PROVIDERS.filter(({ id }) => enabled?.[id]);
  if (providers.length === 0) return null;

  const signIn = async (provider: Provider) => {
    setPending(provider);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: appUrl("login") } });
    if (error) {
      setPending(null);
      toast({ variant: "destructive", title: "Couldn't sign in", description: error.message });
    }
  };

  return (
    <div className="mt-8">
      <div className="space-y-3">
        {providers.map(({ id, name, icon }) => (
          <Button
            key={id}
            type="button"
            variant="outline"
            disabled={pending !== null}
            onClick={() => signIn(id)}
            className="h-11 w-full gap-3"
          >
            {icon}
            {pending === id ? `Opening ${name}…` : `Continue with ${name}`}
          </Button>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-4 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or use your email
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
