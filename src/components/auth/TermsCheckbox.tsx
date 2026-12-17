import { Link } from "react-router-dom";

export function TermsCheckbox() {
  return (
    <div className="flex items-start gap-3 pt-1">
      <input
        id="terms"
        type="checkbox"
        required
        className="mt-0.5 h-5 w-5 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      />
      <label htmlFor="terms" className="text-sm leading-relaxed text-muted-foreground">
        I'm 18 or over, I accept the{" "}
        <Link to="/terms" target="_blank" className="text-primary underline underline-offset-4">terms</Link>
        {" "}and I've read the{" "}
        <Link to="/privacy" target="_blank" className="text-primary underline underline-offset-4">privacy policy</Link>.
      </label>
    </div>
  );
}
