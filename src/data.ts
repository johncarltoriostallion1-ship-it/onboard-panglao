// All resort photos are compressed WebP copies stored in the new Supabase storage (media/opt).
const OPT = "https://azrmegimaqjzyoraotpg.supabase.co/storage/v1/object/public/media/opt/";
export const media = (file: string) => OPT + file.replace(/\.[a-z]+$/i, "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) + ".webp";

export const CONTACT = {
  messenger: "https://m.me/100028289168564",
  whatsapp: "https://wa.me/639922160080",
  phone: "+63 992 216 0080",
  phoneHref: "tel:+639922160080",
  company: "+63 995 940 1799",
  companyHref: "tel:+639959401799",
  email: "onboardpanglaobeachresort@gmail.com",
  location: "Panglao, Bohol, Philippines",
};

import heroImg from "./assets/hero-heart-landmark.webp";
export const HERO_IMG = heroImg;

export type Room = {
  slug: string;
  name: string;
  price: number;
  unit: string;
  capacity: number;
  note: string;
  cooling: "Aircon" | "Fan";
  breakfast: string | null;
  features: string[];
  group?: boolean;
  photos: string[];
};

// Same order, wording and photos as the live site's "Find Your Perfect Stay" section
export const ROOMS: Room[] = [
  {
    slug: "barkadas", name: "Barkadas Room", price: 7200, unit: "per night", capacity: 12,
    note: "Minimum of 6 pax", cooling: "Aircon", breakfast: null, group: true,
    features: ["Capacity of 12 pax", "Split type aircon"],
    photos: [media("1000097014-efeefab0-a254-458f-8337-1c687498bcc2.jpg"), media("1000101585-b503fb19-82f3-4868-b2d6-41f186d9b962.jpg"), media("1000101586-53683ad6-56c9-41be-812f-1672ed885f1d.jpg")],
  },
  {
    slug: "king", name: "King Room", price: 3745, unit: "per night", capacity: 3,
    note: "3 pax, free breakfast", cooling: "Aircon", breakfast: "Free breakfast",
    features: ["Capacity of 3", "Aircon", "Hot & cold shower"],
    photos: [media("1000098415-e7cdb39a-120e-4d83-8dea-bc33acffb5d6.jpg"), media("1000105389-37472df2-069e-40be-be93-c27b937bfea5.jpg")],
  },
  {
    slug: "queen", name: "Queen Room", price: 2495, unit: "per night", capacity: 3,
    note: "2 pax, free breakfast", cooling: "Aircon", breakfast: "Free breakfast",
    features: ["Capacity of 3 pax", "Aircon", "Hot & cold shower"],
    photos: [media("1000085175-5abc71de-a200-4ed3-bdef-da6a84788c10.jpg")],
  },
  {
    slug: "family-7", name: "Family Room7", price: 7200, unit: "per night", capacity: 6,
    note: "6 pax, free breakfast", cooling: "Aircon", breakfast: "Free breakfast",
    features: ["Capacity of 6 pax", "Aircon", "Hot & cold shower"],
    photos: [media("1000085180-7823135c-2076-40ca-bd0a-9b609c6f7317.jpg"), media("1000085181-cbe0503c-88b4-49d4-9ac1-8c5c25d4489a.jpg"), media("1000105394-113b5b15-7f6a-429a-be73-5f2be8aee9ba.jpg"), media("1000105392-113ed698-c88f-46c0-a53e-c2f0fac6aeb7.jpg")],
  },
  {
    slug: "kubo", name: "Kubo Fan Room", price: 1485, unit: "per night", capacity: 3,
    note: "2 pax", cooling: "Fan", breakfast: null,
    features: ["Capacity of 3 pax", "Elec. fan"],
    photos: [media("1000085192-f07fa374-1a3a-45a9-8dbc-6c466e9f8009.jpg"), media("1000085189-0f57199d-2c18-4bc6-88aa-76c3829c63ec.jpg"), media("1000089650-862bfd96-dc52-46ba-b473-13908cec869f.jpg"), media("1000085188-6176a1f5-9fd8-444c-8adb-3b3c0183a654.jpg")],
  },
  {
    slug: "attic", name: "Economy Attic Twin Room", price: 2145, unit: "per night", capacity: 2,
    note: "2 pax", cooling: "Aircon", breakfast: null,
    features: ["Aircon", "Hot & cold shower"],
    photos: [media("1000105661-cb907fa4-1c84-4d23-8179-f186b268c77a.jpg")],
  },
  {
    slug: "quadruple", name: "Quadruple Room", price: 3720, unit: "per night", capacity: 4,
    note: "4 pax without breakfast", cooling: "Aircon", breakfast: null,
    features: ["Capacity of 4 pax", "Mini ref.", "Aircon", "Hot & cold shower"],
    photos: [media("1000105098-cad04a45-6a67-4c4e-a4f1-0f1f0e38c01c.jpg"), media("received_2527093381139525-3cca04ab-5735-4b8d-b25c-bd3883f578ed.jpeg")],
  },
  {
    slug: "family-8", name: "Family Room8", price: 5990, unit: "per night", capacity: 5,
    note: "5 pax, free breakfast", cooling: "Aircon", breakfast: "Free breakfast",
    features: ["Capacity of 5 pax"],
    photos: [media("5631-0100b435-aa6d-4c8b-af8a-a00b9d068129.jpg")],
  },
];

export const EXTRA_RATES = [
  { age: "Ages 11 and up", ac: 650, fan: 450 },
  { age: "Ages 4 to 10", ac: 500, fan: 350 },
];

export type Package = {
  slug: string;
  name: string;
  summary: string;
  price?: string;
  items: string[];
  note?: string;
  photo: string;
};

// Live site "Special Packages" — every package card opens Messenger
export const PACKAGES_INTRO =
  "A tranquil place for relaxation. A romantic place for honeymooners. A perfect place for scuba divers, snorkelers, and fishermen. A great place for children and non-swimmers. Fascinating natural surroundings, more than just sun. A land full of interest for both foreign and local tourists seeking adventure, leisure, pleasure and fun.";

export const PACKAGES: Package[] = [
  {
    slug: "beach-front",
    name: "Beach Front Accommodations",
    summary: "",
    price: "From ₱3,658 per pax",
    items: ["Group of 12 pax for only ₱3,658 per pax", "Group of 10 pax for only ₱3,820 per pax"],
    photo: media("1000098080-773a10c8-4688-4155-b5f1-774f9105c3d6.jpg"),
  },
  {
    slug: "island-hopping",
    name: "Panglao Island Hopping",
    summary: "It is the perfect place to walk in the shallow waters and take photos.",
    items: ["Dolphin Watching", "Balicasag Island", "Virgin Island"],
    note:
      "We suggest booking a private boat or car if you need to be back by a specific time. Shared boats require the whole group to travel together, so everyone must wait for the slowest passengers. For more info, please feel free to contact us: onboardpanglaobeachresort@gmail.com",
    photo: media("inbound2894305615599819103-9ad3dea4-145e-4547-a2f0-dd3fb9943c14.jpg"),
  },
  {
    slug: "countryside",
    name: "Country Side Tour",
    summary: "",
    items: [
      "Chocolate Hills",
      "Philippine Tarsier Sanctuary",
      "Loboc River Cruise",
      "Bilar Man-Made Forest",
      "Baclayon Church",
      "Blood Compact Shrine",
      "Bohollywood",
    ],
    photo: media("inbound241174112662005163-0dbaf2f8-99b7-4cf1-ba9e-af4682079097.jpg"),
  },
  {
    slug: "we-love-to-serve-you",
    name: "We Love to Serve You",
    summary: "Inclusions:",
    items: [
      "Pick up back and forth (Panglao Airport / Tagbilaran Port)",
      "Free Breakfast",
      "Free Dinner",
      "Free Karaoke",
    ],
    note: "For more information, please feel free to contact us.",
    photo: media("1000103668-b20da843-ca2f-43b5-a2a9-b4031dd95da1.jpg"),
  },
];

export const COUNTRYSIDE = [
  { name: "Chocolate Hills" },
  { name: "Philippine Tarsier Sanctuary" },
  { name: "Loboc River Cruise" },
  { name: "Bilar Man-Made Forest" },
  { name: "Baclayon Church" },
  { name: "Blood Compact Shrine" },
];

// Live site "Moments" gallery — same 26 photos, same order
export const GALLERY: { src: string; alt: string }[] = [
  { src: media("received_2057138784887591-3fa2e00f-d42e-401c-ad9b-4c64db0e4b0f.jpeg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound514475129586665184-19e62860-fc14-44aa-9ab4-6b2fb45f5790.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("seed-moment-yoga.png"), alt: "Yoga by the sea" },
  { src: media("inbound7780969461312012063-b16cf9ec-bdd3-4902-a90b-b36900205a13.jpg"), alt: "Shared meals by the shore" },
  { src: media("seed-moment-group-entrance.png"), alt: "Guests at the resort" },
  { src: media("seed-moment-beach-wide.png"), alt: "Beachfront view" },
  { src: media("seed-moment-water.png"), alt: "Turquoise waters" },
  { src: media("seed-moment-turtle.png"), alt: "Underwater encounters" },
  { src: media("inbound6016916542431784289-523894cb-100b-43ae-b939-6200af658b48.jpg"), alt: "A group of Package Tour" },
  { src: media("734554998_1012335864531631_6871665603772861038_n-518ab600-d11c-4912-805a-775544d7231b.webp"), alt: "Onboard Panglao Beach Resort" },
  { src: media("734746981_2066858983910449_1383566595569431059_n-67096c7b-20b5-4b40-8059-e4195793062f.webp"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound8686688380442325240-377ed940-342b-4370-9ef5-82355307d5ea.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound1415506216334053518-a5d3dba1-d786-4346-a4cd-754d5d152efe.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound7416264435756617130-6117558f-a366-48e9-869e-c0f4ec1ce8f1.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound9039115431866705641-e65d92fc-a7a5-47e9-839d-1e61fad326a0.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound6486340516281013234-c6c948c8-ccbf-4c68-b319-fcd43dc92666.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound4072615094514580004-e7cd1ffa-99a4-4107-bea5-753c6bed44f9.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound9062200383107949607-73a22562-00ce-46a9-a135-5c432ac0bb6f.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound6603947147488162952-297a4fa9-7ea0-44d9-8fc0-d75874b82369.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound8711143466785073202-df799d8a-5e8d-48b6-b5a2-c670332f6f15.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound6103715894693029381-58206e5d-6191-4961-a63b-6828da1d8231.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound4878804465154457485-ca4722e6-37f8-470b-969e-8b09beec3491.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("inbound8486755668386395946-40e0ad63-cabe-4cf9-a9f7-2ccf5f1199f9.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("1000101660-e4844fed-6c03-4fbd-ac29-b71decf0e357.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("1000103750-ea5b6b07-c8be-4887-b1bd-4303cb3388fd.jpg"), alt: "Onboard Panglao Beach Resort" },
  { src: media("1000107611-bc850104-6d93-46c9-80c0-9edc1e113fcc.jpg"), alt: "Onboard Panglao Beach Resort" },
];

// Live site "Kwento ng mga bisita" — all 6 reviews as shown there
export const REVIEWS: { name: string; from: string; text: string; photo?: string }[] = [
  { name: "Desislava Stoycheva", from: "Germany", text: "The place is a real paradise. Staying 2 weeks wasn't enough for me. The blue water in front of the resort, the reef and the amazing and hospitable atmosphere are amazing. Best place to see thousand of starfishes. Relaxing, swimming, snorkeling or just enjoying the evening with friends. Best place in Bohol.", photo: media("Screenshot_20260817_110740_Instagram-d5b01d46-45e5-4ac6-968b-4e3457eaae5c.jpg") },
  { name: "Pranab", from: "Pranab", text: "Your resort in Panglao, Bohol could benefit from an online booking system. We can help Onboard Panglao Beach Resort implement a seamless booking experience to attract more guests. Happy to share a cou…" },
  { name: "Lanilyn Trinidad", from: "Manila, Philippines", text: "The place is so beautiful, best if you need to relax. so worth it. the beach is just a few steps from the rooms. the place is so clean also the beach. nice view for snorkeling. staffs are accommodating best experience so far in Bohol." },
  { name: "Maria Santos", from: "Cebu, Philippines", text: "Ang ganda ng beachfront at napaka-welcoming ng staff! Sulit na sulit ang stay namin. Babalik kami for sure." },
  { name: "James Whitfield", from: "Sydney, Australia", text: "A hidden gem in Panglao. Woke up to the ocean every morning, the countryside tour was unforgettable. Highly recommended!" },
  { name: "Aiko Tanaka", from: "Osaka, Japan", text: "So peaceful and clean. The family-style hospitality made us feel at home. Thank you Onboard Panglao!" },
];

// Reels — placeholder clips made from resort photos. To use a real video: put the .mp4 in /public/videos
// and point src at it (poster = cover image shown while loading).
export type Reel = { kicker: string; title: string; place: string; poster?: string; src?: string };
export const REELS: Reel[] = [
  { kicker: "Resort reel", title: "Front beach", place: "Onboard Panglao, Bohol", src: "/videos/front-beach.mp4" },
  { kicker: "Resort reel", title: "Resort & reef", place: "Onboard Panglao, Bohol", src: "/videos/resort-life.mp4" },
  { kicker: "Resort reel", title: "Bar & Restaurant", place: "Onboard Panglao, Bohol", src: "/videos/bar-restaurant.mp4" },
  { kicker: "Tour reel", title: "Country Side Tour", place: "Chocolate Hills, Bohol", src: "/videos/countryside.mp4" },
]

export const peso = (n: number) => "₱" + n.toLocaleString("en-PH");
