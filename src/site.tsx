import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "./lib/supabase";
import {
  CONTACT, EXTRA_RATES, GALLERY, HERO_IMG, media, PACKAGES, REELS, REVIEWS, ROOMS,
  type Package, type Reel, type Room,
} from "./data";
import entrance from "./assets/entrance.webp";
import story from "./assets/story-group.webp";
import dining from "./assets/dining.webp";
import hills from "./assets/tour-chocolate-hills.webp";

/* Every replaceable photo on the site, by slot. Labels are shown in the admin panel. */
export const PHOTO_SLOTS: { key: string; label: string; group: string }[] = [
  { key: "hero", label: "Homepage hero (big top photo)", group: "Homepage" },
  { key: "aboutBig", label: "About Us — big photo", group: "Homepage" },
  { key: "aboutSmall", label: "About Us — small overlapping photo", group: "Homepage" },
  { key: "expFrontBeach", label: "Experience — Front Beach", group: "Homepage" },
  { key: "expBar", label: "Experience — Bar & Restaurant", group: "Homepage" },
  { key: "expRooms", label: "Experience — Comfortable Rooms", group: "Homepage" },
  { key: "expTours", label: "Experience — Bohol Tours", group: "Homepage" },
  { key: "islandHopping", label: "On the Water — tall photo", group: "Homepage" },
  { key: "countryChocolate", label: "Countryside — Chocolate Hills", group: "Homepage" },
  { key: "countryTarsier", label: "Countryside — Tarsier Sanctuary", group: "Homepage" },
  { key: "countryLoboc", label: "Countryside — Loboc River Cruise", group: "Homepage" },
  { key: "countryIsland", label: "Countryside — Balicasag & Virgin Island", group: "Homepage" },
  { key: "story", label: "Our Story photo", group: "Homepage" },
  { key: "contactBg", label: "Get in Touch — background photo", group: "All pages" },
  { key: "headRooms", label: "Rooms page header", group: "Page headers" },
  { key: "headPackages", label: "Packages page header", group: "Page headers" },
  { key: "headTours", label: "Tours page header", group: "Page headers" },
  { key: "headGallery", label: "Gallery page header", group: "Page headers" },
  { key: "headVideos", label: "Videos page header", group: "Page headers" },
  { key: "headAbout", label: "About page header", group: "Page headers" },
  { key: "headReviews", label: "Reviews page header", group: "Page headers" },
  { key: "headContact", label: "Contact page header", group: "Page headers" },
  { key: "toursHills", label: "Tours page — countryside photo", group: "Tours & About pages" },
  { key: "toursIsland", label: "Tours page — island hopping photo", group: "Tours & About pages" },
  { key: "aboutStoryBig", label: "About page — story big photo", group: "Tours & About pages" },
  { key: "aboutStorySmall", label: "About page — story small photo", group: "Tours & About pages" },
  { key: "aboutWhy", label: "About page — 'unique setting' photo", group: "Tours & About pages" },
];

const group = media("seed-moment-group-entrance.png");
const beach = media("seed-moment-beach-wide.png");
export const DEFAULT_PHOTOS: Record<string, string> = {
  hero: HERO_IMG,
  aboutBig: entrance,
  aboutSmall: media("seed-moment-water.png"),
  expFrontBeach: beach,
  expBar: media("inbound6016916542431784289-523894cb-100b-43ae-b939-6200af658b48.jpg"),
  expRooms: ROOMS[3].photos[0],
  expTours: media("inbound7780969461312012063-b16cf9ec-bdd3-4902-a90b-b36900205a13.jpg"),
  islandHopping: media("seed-moment-turtle.png"),
  countryChocolate: hills,
  countryTarsier: PACKAGES[2].photo,
  countryLoboc: media("inbound6016916542431784289-523894cb-100b-43ae-b939-6200af658b48.jpg"),
  countryIsland: PACKAGES[1].photo,
  story: group,
  contactBg: beach,
  headRooms: ROOMS[4].photos[0],
  headPackages: PACKAGES[0].photo,
  headTours: PACKAGES[2].photo,
  headGallery: beach,
  headVideos: media("seed-moment-water.png"),
  headAbout: entrance,
  headReviews: group,
  headContact: beach,
  toursHills: hills,
  toursIsland: PACKAGES[1].photo,
  aboutStoryBig: group,
  aboutStorySmall: story,
  aboutWhy: dining,
};

export type Contact = typeof CONTACT;
export type Review = { name: string; from: string; text: string; photo?: string };
export type ExtraRate = { age: string; ac: number; fan: number };
export type Hero = { title: string; accent: string; sub: string };

export type SiteData = {
  ROOMS: Room[];
  PACKAGES: Package[];
  GALLERY: { src: string; alt: string }[];
  REELS: Reel[];
  REVIEWS: Review[];
  CONTACT: Contact;
  EXTRA_RATES: ExtraRate[];
  PHOTOS: Record<string, string>;
  HERO: Hero;
};

export const DEFAULTS: SiteData = {
  ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES,
  PHOTOS: DEFAULT_PHOTOS,
  HERO: { title: "Loved by Guests", accent: "Since Day One.", sub: "A unique environment of Onboard Panglao Beach Resort." },
};

/* Database key for each section */
export const KEYS: Record<keyof SiteData, string> = {
  ROOMS: "rooms", PACKAGES: "packages", GALLERY: "gallery", REELS: "reels", REVIEWS: "reviews",
  CONTACT: "contact", EXTRA_RATES: "extra_rates", PHOTOS: "photos", HERO: "hero",
};

/** Keep only real uploaded/hosted photos ("" = photo deleted by admin). Built-in photos are bundled with the site and must never be stored
    as addresses (their address differs between preview and the live server). */
export function onlyUploaded(p: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(p || {}).filter(([k, v]) => v === "" || (v && /^https?:\/\//.test(v) && v !== DEFAULT_PHOTOS[k])));
}

/** Merge rows from the database over the defaults. Anything missing keeps its default. */
export function mergeRows(rows: { key: string; value: unknown }[] | null | undefined): SiteData {
  const out: SiteData = { ...DEFAULTS, PHOTOS: { ...DEFAULT_PHOTOS } };
  for (const [name, key] of Object.entries(KEYS) as [keyof SiteData, string][]) {
    const row = rows?.find((r) => r.key === key);
    if (!row || row.value == null) continue;
    if (name === "PHOTOS") out.PHOTOS = { ...DEFAULT_PHOTOS, ...onlyUploaded(row.value as Record<string, string>) };
    else if (name === "CONTACT") out.CONTACT = { ...CONTACT, ...(row.value as Contact) };
    else if (name === "HERO") out.HERO = { ...DEFAULTS.HERO, ...(row.value as Hero) };
    else if (Array.isArray(row.value)) (out as any)[name] = row.value;
  }
  // phone/WhatsApp links follow the numbers typed in the admin
  const digits = (s: string) => s.replace(/[^\d+]/g, "");
  out.CONTACT = {
    ...out.CONTACT,
    phoneHref: "tel:" + digits(out.CONTACT.phone),
    companyHref: "tel:" + digits(out.CONTACT.company),
    whatsapp: out.CONTACT.whatsapp || "https://wa.me/" + digits(out.CONTACT.phone).replace("+", ""),
  };
  return out;
}

const Ctx = createContext<SiteData>(DEFAULTS);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(() => {
    try {
      const cached = localStorage.getItem("onboard-site-cache");
      if (cached) return mergeRows(JSON.parse(cached));
    } catch { /* ignore */ }
    return DEFAULTS;
  });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data: rows, error } = await supabase.from("content").select("key,value");
      if (!alive || error || !rows) return;
      setData(mergeRows(rows));
      try { localStorage.setItem("onboard-site-cache", JSON.stringify(rows)); } catch { /* ignore */ }
    };
    load();

    // Live: whenever the admin saves, every open page updates by itself
    const channel = supabase
      .channel("site-content-" + Math.random().toString(36).slice(2))
      .on("postgres_changes", { event: "*", schema: "public", table: "content" }, () => load())
      .subscribe();

    // Fallback: refresh when the visitor comes back to the tab
    const onFocus = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onFocus);
    window.addEventListener("focus", onFocus);

    return () => {
      alive = false;
      supabase.removeChannel(channel);
      document.removeEventListener("visibilitychange", onFocus);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return <Ctx.Provider value={data}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);
