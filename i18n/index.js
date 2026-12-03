import { islands as BASE_ISLANDS, profile as BASE_PROFILE } from "./base";
import en from "./en";
import fr from "./fr";
import de from "./de";
import es from "./es";

export const SITE_URL = "https://jbusodev.github.io";
export const DEFAULT_LOCALE = "en";
export const LOCALES = ["en", "fr", "de", "es"];
export const LOCALE_NAMES = { en: "English", fr: "Français", de: "Deutsch", es: "Español" };
export const LOCALE_TAGS = { en: "en_US", fr: "fr_CH", de: "de_CH", es: "es_ES" };

const DICTS = { en, fr, de, es };

// The default language lives at the root, the others under /fr/, /de/, /es/.
export const localePath = locale => (locale === DEFAULT_LOCALE ? "/" : `/${locale}/`);
export const localeUrl = locale => SITE_URL + localePath(locale);

export const format = (template, vars) => template.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ""));

// Merge the language-neutral data with one language's strings into the shape
// the 3D world and the panels use.
export function getContent(locale = DEFAULT_LOCALE) {
  const t = DICTS[locale] || DICTS[DEFAULT_LOCALE];
  const islands = BASE_ISLANDS.map(base => {
    const { items, book, ...strings } = t.islands[base.id];
    const island = { ...base, ...strings };
    if (base.projects) island.projects = base.projects.map(p => ({ ...p, ...items[p.id] }));
    if (base.book) island.book = { ...base.book, ...book };
    return island;
  });
  return {
    locale,
    meta: t.meta,
    ui: t.ui,
    profile: {
      name: BASE_PROFILE.name,
      sameAs: BASE_PROFILE.sameAs,
      role: t.profile.role,
      tagline: t.profile.tagline,
      links: BASE_PROFILE.links.map(l => ({ ...l, label: t.ui.links[l.id] })),
    },
    islands,
  };
}
