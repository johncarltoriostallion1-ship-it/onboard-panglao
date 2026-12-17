/* Content model for the website (index.html) and the admin panel.
   Defaults below match what is written in index.html. The admin saves changes to the Supabase
   "content" table under KEYS; src/content.ts applies them to the page. */

export type Reel = { kicker?: string; title?: string; place?: string; src?: string };
export type Review = { name: string; from?: string; text: string; rating?: number; photo?: string };
export type Room = { name: string; specs: string; guests: string; breakfast: string; price: number; photos: string[] };
export type Rate = { age: string; ac: number; fan: number };
export type Package = { name: string; items: string[]; note?: string; photo: string };
export type Photo = { src: string; alt: string };
export type Hero = { pre: string; line1: string; line2: string; post: string; sub: string };
export type Tours = { stops: string[]; waterTitle: string; waterText: string; tip: string };
export type Contact = { messenger: string; whatsapp: string; phone: string; company: string; email: string; address: string; maps: string };

export type SiteData = {
  REELS: Reel[]; REVIEWS: Review[]; PHOTOS: Record<string, string>; HERO: Hero;
  ROOMS: Room[]; EXTRA_RATES: Rate[]; PACKAGES: Package[]; TOURS: Tours; GALLERY: Photo[]; CONTACT: Contact;
};

const I = (f: string) => "/img/" + f;

/* Single photos on the page, by slot (data-photo="slot" in index.html). */
export const PHOTO_SLOTS: { key: string; label: string; group: string }[] = [
  { key: "hero", label: "Top photo (computer)", group: "Top of page" },
  { key: "heroMobile", label: "Top photo (phone)", group: "Top of page" },
  { key: "about1", label: "About — big photo", group: "About" },
  { key: "about2", label: "About — small photo", group: "About" },
  { key: "toursShot", label: "Tours — photo beside the stops", group: "Tours" },
  { key: "water1", label: "Island hopping — tall photo", group: "Tours" },
  { key: "water2", label: "Island hopping — small photo 1", group: "Tours" },
  { key: "water3", label: "Island hopping — small photo 2", group: "Tours" },
  { key: "story", label: "Our story photo", group: "Our story" },
];
export const DEFAULT_PHOTOS: Record<string, string> = {
  hero: I("hero.webp"), heroMobile: I("hero-m.webp"), about1: I("p01.webp"), about2: I("p36.webp"),
  toursShot: I("p28.webp"), water1: I("p31.webp"), water2: I("p32.webp"), water3: I("p38.webp"), story: I("p39.webp"),
};

export const DEFAULTS: SiteData = {
  REELS: [
    { kicker: "Resort reel", title: "Front beach", place: "Onboard Panglao, Bohol", src: "/videos/front-beach.mp4" },
    { kicker: "Resort reel", title: "Resort & reef", place: "Onboard Panglao, Bohol", src: "/videos/resort-life.mp4" },
    { kicker: "Resort reel", title: "Bar & Restaurant", place: "Onboard Panglao, Bohol", src: "/videos/bar-restaurant.mp4" },
    { kicker: "Tour reel", title: "Country Side Tour", place: "Chocolate Hills, Bohol", src: "/videos/countryside.mp4" },
    { kicker: "Resort reel", title: "Food & dining", place: "Onboard Panglao, Bohol", src: "/videos/food.mp4" },
  ],
  REVIEWS: [
    { name: "Desislava Stoycheva", from: "Germany", text: "The place is a real paradise. Staying 2 weeks wasn't enough for me. The blue water in front of the resort, the reef and the amazing and hospitable atmosphere are amazing. Best place to see thousand of starfishes. Relaxing, swimming, snorkeling or just enjoying the evening with friends. Best place in Bohol." },
    { name: "Lanilyn Trinidad", from: "Manila, Philippines", text: "The place is so beautiful, best if you need to relax. So worth it. The beach is just a few steps from the rooms. The place is so clean, also the beach. Nice view for snorkeling. Staffs are accommodating. Best experience so far in Bohol." },
  ],
  PHOTOS: { ...DEFAULT_PHOTOS },
  HERO: {
    pre: "Your perfect", line1: "Beach", line2: "Escape", post: "awaits you!",
    sub: "Affordable, hassle-free beachfront resort in Panglao, Bohol. Rooms, restaurant, island hopping and countryside tour packages.",
  },
  ROOMS: [
    { name: "Barkadas Room", specs: "Capacity of 12 pax, split-type aircon", guests: "Minimum of 6 pax", breakfast: "No breakfast", price: 7200, photos: [I("p07.webp"), I("p08.webp")] },
    { name: "King Room", specs: "Capacity of 3, aircon, hot & cold shower", guests: "3 pax", breakfast: "Free breakfast", price: 3745, photos: [I("p10.webp"), I("p11.webp")] },
    { name: "Queen Room", specs: "Capacity of 3 pax, aircon, hot & cold shower", guests: "2 pax", breakfast: "Free breakfast", price: 2495, photos: [I("p12.webp")] },
    { name: "Family Room 7", specs: "Capacity of 6 pax, aircon, hot & cold shower", guests: "6 pax", breakfast: "Free breakfast", price: 7200, photos: [I("p14.webp"), I("p15.webp"), I("p16.webp")] },
    { name: "Kubo Fan Room", specs: "Capacity of 3 pax, electric fan", guests: "2 pax", breakfast: "No breakfast", price: 1485, photos: [I("p20.webp"), I("p17.webp"), I("p18.webp"), I("p19.webp")] },
    { name: "Economy Attic Twin Room", specs: "Aircon, hot & cold shower", guests: "2 pax", breakfast: "No breakfast", price: 2145, photos: [I("p21.webp")] },
    { name: "Quadruple Room", specs: "Capacity of 4 pax, mini ref, aircon, hot & cold shower", guests: "4 pax", breakfast: "Without breakfast", price: 3720, photos: [I("p22.webp"), I("p23.webp")] },
    { name: "Family Room 8", specs: "Capacity of 5 pax", guests: "5 pax", breakfast: "Free breakfast", price: 5990, photos: [I("p13.webp")] },
  ],
  EXTRA_RATES: [
    { age: "Ages 11 and up", ac: 650, fan: 450 },
    { age: "Ages 4 to 10", ac: 500, fan: 350 },
  ],
  PACKAGES: [
    { name: "Beach Front Accommodations", items: ["Group of 12 pax: only ₱3,658 per pax", "Group of 10 pax: only ₱3,820 per pax"], note: "", photo: I("p03.webp") },
    { name: "Panglao Island Hopping", items: ["Dolphin Watching", "Balicasag Island", "Virgin Island"], note: "The perfect place to walk in the shallow waters and take photos.", photo: I("p04.webp") },
    { name: "Country Side Tour", items: ["Chocolate Hills", "Philippine Tarsier Sanctuary", "Loboc River Cruise", "Bilar Man-Made Forest", "Baclayon Church", "Blood Compact Shrine", "Bohollywood"], note: "", photo: I("p05.webp") },
    { name: "We love to serve you", items: ["Pick up back and forth (Panglao Airport / Tagbilaran Port)", "Free breakfast", "Free dinner", "Free karaoke"], note: "For further information please feel free to contact us.", photo: I("p06.webp") },
  ],
  TOURS: {
    stops: ["Chocolate Hills", "Philippine Tarsier Sanctuary", "Loboc River Cruise", "Bilar Man-Made Forest", "Baclayon Church", "Blood Compact Shrine"],
    waterTitle: "Private Panglao island hopping.",
    waterText: "Dolphin Watching, Balicasag Island and Virgin Island: the perfect spot to walk in shallow waters and take stunning photos.",
    tip: "Book a private boat or car if you need to be back by a specific time. Shared boats travel as one group, so everyone waits for the slowest passengers.",
  },
  GALLERY: [
    ["p25", "The resort team posing under the gate"], ["p33", "Guests at dinner in the open-air restaurant at night"],
    ["p46", "Guests having lunch beside the woven heart landmark"], ["p35", "A boodle feast laid out on a table overlooking the sea"],
    ["p42", "A family under the Onboard Panglao gate"], ["p47", "The gate and bamboo house from the garden"],
    ["p26", "A long table of guests sharing a meal in the restaurant"], ["p30", "Palm shadows on white sand at the water's edge"],
    ["p48", "A big group around a buffet table on the lawn"], ["p41", "The gate and restaurant lit up at night"],
    ["p50", "A group of guests in front of the gate"], ["p29", "Guests giving a thumbs up at the entrance"],
    ["p40", "Two guests under the gate at dusk"], ["p37", "The resort dog sitting in front of the heart landmark"],
    ["p43", "Guests around a boodle table under the gate"], ["p34", "The heart landmark seen through a bamboo window"],
  ].map(([f, alt]) => ({ src: I(f + ".webp"), alt })),
  CONTACT: {
    messenger: "https://m.me/100028289168564", whatsapp: "https://wa.me/639922160080",
    phone: "+63 992 216 0080", company: "+63 995 940 1799", email: "onboardpanglaobeachresort@gmail.com",
    address: "Sitio Daorong, Danao, Panglao, Bohol",
    maps: "https://www.google.com/maps/search/?api=1&query=Onboard+Panglao+Beach+Resort+Danao+Panglao+Bohol",
  },
};

/* Database keys (table "content"). */
export const KEYS: Record<keyof SiteData, string> = {
  REELS: "reels", REVIEWS: "reviews", PHOTOS: "page_photos", HERO: "page_hero", ROOMS: "page_rooms",
  EXTRA_RATES: "page_extra", PACKAGES: "page_packages", TOURS: "page_tours", GALLERY: "page_gallery", CONTACT: "page_contact",
};

/** Keep only uploaded photos (http…) or deleted ones (""). Built-in photos are never stored. */
export function onlyUploaded(p: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(p || {}).filter(([k, v]) => v === "" || (v && /^https?:\/\//.test(v) && v !== DEFAULT_PHOTOS[k])));
}

/** Merge rows from the database over the defaults. */
export function mergeRows(rows: { key: string; value: unknown }[] | null | undefined): SiteData {
  const out: SiteData = structuredClone(DEFAULTS);
  for (const [name, key] of Object.entries(KEYS) as [keyof SiteData, string][]) {
    const v = rows?.find((r) => r.key === key)?.value;
    if (v == null) continue;
    if (name === "PHOTOS") out.PHOTOS = { ...DEFAULT_PHOTOS, ...onlyUploaded(v as Record<string, string>) };
    else if (name === "HERO" || name === "TOURS" || name === "CONTACT") (out as any)[name] = { ...(DEFAULTS as any)[name], ...(v as object) };
    else if (Array.isArray(v)) (out as any)[name] = v;
  }
  return out;
}
