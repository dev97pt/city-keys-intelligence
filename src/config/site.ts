/** Property Ownership Tours, opened in a new tab wherever "Experiences" appears. */
export const TOURS_URL = "https://www.kingsncompany.com/POT";

/** Set to true to bring Neighborhood Intel back for members, admins and public city pages. */
export const NEIGHBORHOOD_INTEL_ENABLED: boolean = false;

/** Set to true to show the AI assistant, once ANTHROPIC_API_KEY is set in Supabase. */
export const AI_ASSISTANT_ENABLED: boolean = false;

/** Full web address of a page in this app, including the /KTTC folder it lives in. */
export const appUrl = (path = "") => `${window.location.origin}${import.meta.env.BASE_URL}${path}`;

/** Date the current privacy policy and terms took effect. Change it when either text in src/content/legal changes. */
export const TERMS_VERSION = "2026-12-17";

/** The Kings 'n Company website, which this app is part of. */
export const MAIN_WEBSITE_URL = "https://www.kingsncompany.com/";
