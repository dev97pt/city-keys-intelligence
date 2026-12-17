import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "The Challenge", id: "challenge" },
  { label: "The Keys Way", id: "kttc-way" },
  { label: "Platform", id: "platform" },
  { label: "About", id: "about" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const goToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="font-serif text-xl font-semibold text-foreground">
          Keys to the City
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-8 lg:flex">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={`#${l.id}`}
              onClick={(e) => goToSection(e, l.id)}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/explore"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Destinations
          </Link>
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link to="/login">Log In</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/signup">Apply Now</Link>
            </Button>
          </div>
        </div>

        {/* Mobile toggle */}
        <button type="button"
          className="-mr-2.5 flex h-11 w-11 items-center justify-center text-foreground lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-menu" className="border-t border-border bg-background px-6 pb-6 pt-4 lg:hidden">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={`#${l.id}`}
              className="block py-3 text-sm text-muted-foreground"
              onClick={(e) => goToSection(e, l.id)}
            >
              {l.label}
            </a>
          ))}
          <Link
            to="/explore"
            className="block py-3 text-sm text-muted-foreground"
            onClick={() => setOpen(false)}
          >
            Destinations
          </Link>
          <div className="mt-4 flex flex-col gap-3">
            <Button asChild variant="outline" className="h-11 w-full">
              <Link to="/login">Log In</Link>
            </Button>
            <Button asChild className="h-11 w-full">
              <Link to="/signup">Apply Now</Link>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}
