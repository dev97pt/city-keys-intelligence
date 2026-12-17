import { Link } from "react-router-dom";
import { TOURS_URL } from "@/config/site";
import { useAuth } from "@/components/AuthProvider";

export function Footer() {
  const { user } = useAuth();
  return (
    <footer className="border-t border-border/50 px-6 py-12">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
        <div>
          <p className="font-serif text-lg font-semibold text-foreground">Keys to the City</p>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            Your insider platform for building life abroad.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Platform</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li><a href="#platform" className="inline-block py-1 transition-colors hover:text-foreground">City Papers</a></li>
            <li><a href="#platform" className="inline-block py-1 transition-colors hover:text-foreground">Webinar Library</a></li>
            <li><a href="#platform" className="inline-block py-1 transition-colors hover:text-foreground">Partner Introductions</a></li>
            <li><a href="#platform" className="inline-block py-1 transition-colors hover:text-foreground">Community</a></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Experiences</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li><a href={TOURS_URL} target="_blank" rel="noopener noreferrer" className="inline-block py-1 transition-colors hover:text-foreground">Property Ownership Tours</a></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Company</p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            <li><a href="#about" className="inline-block py-1 transition-colors hover:text-foreground">About</a></li>
            <li><Link to={user ? "/dashboard" : "/login"} className="inline-block py-1 transition-colors hover:text-foreground">{user ? "My dashboard" : "Log In"}</Link></li>
            <li><a href="mailto:contact@keystothecity.com" className="inline-block py-1 transition-colors hover:text-foreground">Contact</a></li>
            <li><Link to="/privacy" className="inline-block py-1 transition-colors hover:text-foreground">Privacy Policy</Link></li>
            <li><Link to="/terms" className="inline-block py-1 transition-colors hover:text-foreground">Terms</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-6xl border-t border-border/30 pt-6">
        <p className="text-xs text-muted-foreground text-center">
          © 2026 Keys to the City. A Kings 'n Company initiative.
        </p>
      </div>
    </footer>
  );
}
