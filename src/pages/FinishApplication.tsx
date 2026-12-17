import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/components/AuthProvider";
import { TermsCheckbox } from "@/components/auth/TermsCheckbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TERMS_VERSION } from "@/config/site";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

/** People who join with Google or Apple skip the sign-up form, so they accept the terms here. */
export default function FinishApplication() {
  const { user, loading, signOut } = useAuth();
  const [fullName, setFullName] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) setFullName((name) => name || user.user_metadata.full_name || "");
  }, [user]);

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.user_metadata.terms_version) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const full_name = fullName.trim();
    // The name goes first: accepting the terms sends the application to the team.
    const { error: profileError } = await supabase.from("profiles").update({ full_name }).eq("id", user.id);
    const { error } = profileError
      ? { error: profileError }
      : await supabase.auth.updateUser({
          data: { full_name, terms_version: TERMS_VERSION, terms_accepted_at: new Date().toISOString() },
        });
    setSaving(false);
    if (error) {
      toast({ variant: "destructive", title: "Couldn't send your application", description: error.message });
      return;
    }
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        <p className="mb-8 text-center font-serif text-2xl font-semibold text-foreground">Keys to the City</p>
        <h1 className="text-center font-serif text-3xl font-semibold text-foreground">One last step</h1>
        <p className="mt-2 text-balance text-center text-sm text-muted-foreground">
          Check your name and accept the terms to continue as {user.email}.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              pattern=".*\S.*"
              className="mt-1"
              placeholder="Your name"
            />
          </div>
          <TermsCheckbox />
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Sending…" : "Continue"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Not you?{" "}
          <button type="button" onClick={signOut} className="text-primary underline underline-offset-4">
            Sign out
          </button>
        </p>
      </div>
    </div>
  );
}
