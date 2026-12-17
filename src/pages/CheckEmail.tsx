import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail } from "lucide-react";
import { appUrl } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function CheckEmail() {
  const email = (useLocation().state as { email?: string } | null)?.email;
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  const handleResend = async () => {
    if (!email) return;
    setSending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: appUrl() },
    });
    setSending(false);
    if (error) {
      toast({ variant: "destructive", title: "Couldn't send the email", description: error.message });
    } else {
      toast({ title: "Email sent again", description: "Use the link in the newest email." });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-primary/20 bg-primary/5">
          <Mail className="h-10 w-10 text-primary" aria-hidden="true" />
        </div>
        <h1 className="mt-8 font-serif text-3xl font-semibold text-foreground">Check your email</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          We sent a confirmation link to{" "}
          {email ? <strong className="break-words font-medium text-foreground">{email}</strong> : "your email address"}.
          Open it to confirm your address.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We'll then review your application, usually within 24–48 hours, and email you when you're approved.
        </p>

        <Button asChild className="mt-8 w-full bg-primary text-primary-foreground hover:bg-primary/90">
          <Link to="/">Back to the main page</Link>
        </Button>
        {email && (
          <Button variant="outline" onClick={handleResend} disabled={sending} className="mt-3 w-full">
            {sending ? "Sending…" : "Send the email again"}
          </Button>
        )}

        <p className="mt-6 text-sm text-muted-foreground">
          Nothing there? Check your spam folder. Already have an account?{" "}
          <Link to="/login" className="text-primary underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
