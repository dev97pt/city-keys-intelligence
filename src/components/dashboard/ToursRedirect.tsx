import { useEffect } from "react";
import { TOURS_URL } from "@/config/site";

/** Sends old /dashboard/experiences links to the Property Ownership Tours website. */
export function ToursRedirect() {
  useEffect(() => {
    window.location.replace(TOURS_URL);
  }, []);
  return (
    <p className="py-16 text-center text-sm text-muted-foreground">
      Opening <a href={TOURS_URL} className="text-primary underline">Property Ownership Tours</a>…
    </p>
  );
}
