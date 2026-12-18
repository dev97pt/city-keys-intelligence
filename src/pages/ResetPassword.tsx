import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { consumeEmailLink } from "@/lib/emailLink";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [hasSession, setHasSession] = useState<boolean | null>(null);

  // A valid email link signs the user in. Without a session the link is expired or already used.
  useEffect(() => {
    consumeEmailLink()
      .then(() => supabase.auth.getSession())
      .then(({ data }) => setHasSession(!!data.session));
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } else {
      toast({ title: "Password updated", description: "You can now sign in with your new password." });
      navigate("/login");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 block text-center font-serif text-2xl font-semibold text-foreground">
          Keys to the City
        </Link>
        {hasSession === false && (
          <div className="text-center">
            <h1 className="font-serif text-3xl font-semibold text-foreground">This link has expired</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Reset links work once and last one hour. Request a new one to set your password.
            </p>
            <Button asChild className="mt-8 w-full">
              <Link to="/forgot-password">Send a new link</Link>
            </Button>
          </div>
        )}
        {hasSession && (
          <>
            <h1 className="text-center font-serif text-3xl font-semibold text-foreground">Set new password</h1>
            <form onSubmit={handleUpdate} className="mt-8 space-y-4">
              <div>
                <Label htmlFor="password">New Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="mt-1" />
              </div>
              <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                {loading ? "Updating…" : "Update Password"}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
