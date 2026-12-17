import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Country = Tables<"countries">;
export type City = Tables<"cities">;

// build/publicPages.ts uses the same keys to write these pages at build time.
export const destinationKeys = {
  countries: ["countries", "active"],
  country: (slug: string) => ["country", slug],
};

/** Countries open to the public. */
export const useCountries = () =>
  useQuery({
    queryKey: destinationKeys.countries,
    queryFn: async (): Promise<Country[]> => {
      const { data, error } = await supabase.from("countries").select("*").eq("is_active", true).order("name");
      if (error) throw error;
      return data;
    },
  });

/** A country and its cities, or null if there is no such country. */
export const useCountry = (slug = "") =>
  useQuery({
    queryKey: destinationKeys.country(slug),
    enabled: Boolean(slug),
    queryFn: async (): Promise<{ country: Country; cities: City[] } | null> => {
      const { data: country, error } = await supabase.from("countries").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      if (!country) return null;
      const { data: cities, error: citiesError } = await supabase.from("cities").select("*").eq("country_id", country.id).order("name");
      if (citiesError) throw citiesError;
      return { country, cities };
    },
  });
