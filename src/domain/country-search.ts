import { FIFA_COUNTRIES } from "../data/countries-fifa-211";
import type { Locale } from "./types";
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]/g, "");
export function search(input: string, locale: Locale, tab = "") {
  const q = normalize(input);
  return FIFA_COUNTRIES.filter((c) => !tab || c.confederation === tab)
    .map((c) => {
      const code = normalize(c.code);
      const terms = [code, ...c.aliases.es, ...c.aliases.en].map(normalize);
      return {
        c,
        rank:
          code === q
            ? 0
            : normalize(c.name[locale]).startsWith(q)
              ? 1
              : terms.some((a) => a.startsWith(q))
                ? 2
                : terms.some((a) => a.includes(q))
                  ? 3
                  : 4,
      };
    })
    .filter((v) => v.rank < 4)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        a.c.name[locale].localeCompare(b.c.name[locale], locale),
    )
    .map((v) => v.c);
}
