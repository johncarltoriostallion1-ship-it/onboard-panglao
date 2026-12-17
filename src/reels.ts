/* Videos section for the main site.
   - Videos come from the admin panel (Supabase "content" row with key "reels").
   - Tap to play WITH sound. Only one video plays at a time, so sounds never overlap.
   - A playing video pauses when it scrolls out of view. */

type Reel = { kicker?: string; title?: string; place?: string; src?: string };

const SB_URL = "https://azrmegimaqjzyoraotpg.supabase.co";
const SB_KEY = "sb_publishable_khJsQeb8V0rBuuTJEgdGEA_Y1eqT5yu";
const CACHE = "onboard-reels";

const DEFAULT_REELS: Reel[] = [
  { kicker: "Resort reel", title: "Front beach", place: "Onboard Panglao, Bohol", src: "/videos/front-beach.mp4" },
  { kicker: "Resort reel", title: "Resort & reef", place: "Onboard Panglao, Bohol", src: "/videos/resort-life.mp4" },
  { kicker: "Resort reel", title: "Bar & Restaurant", place: "Onboard Panglao, Bohol", src: "/videos/bar-restaurant.mp4" },
  { kicker: "Tour reel", title: "Country Side Tour", place: "Chocolate Hills, Bohol", src: "/videos/countryside.mp4" },
  { kicker: "Resort reel", title: "Food & dining", place: "Onboard Panglao, Bohol", src: "/videos/food.mp4" },
];

const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5Z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';

const esc = (s = "") => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const box = document.getElementById("reels") as HTMLElement | null;
let current = "";
let io: IntersectionObserver | null = null;

/* Layout: one big "featured" player + the rest lined up in a column beside it.
   Tapping an item in the line moves it into the big player and plays it with sound. */
function render(reels: Reel[]) {
  if (!box) return;
  const list = reels.filter((r) => r && r.src);
  const sig = JSON.stringify(list);
  if (sig === current) return;
  current = sig;
  const section = document.getElementById("videos");
  if (section) section.hidden = list.length === 0;
  if (!list.length) { box.innerHTML = ""; return; }
  box.dataset.n = String(list.length);

  const meta = (r: Reel) => `${r.kicker ? `<small>${esc(r.kicker)}</small>` : ""}${r.title ? `<b>${esc(r.title)}</b>` : ""}${r.place ? `<span>${esc(r.place)}</span>` : ""}`;
  box.innerHTML = `
    <div class="feat">
      <div class="vc-media">
        <video playsinline preload="metadata"></video>
        <button class="vc-play" type="button">${PLAY}</button>
        <div class="vc-meta"></div>
      </div>
    </div>
    ${list.length > 1 ? `<ol class="vline">${list.map((r, i) => `
      <li><button type="button" data-i="${i}" aria-pressed="false">
        <span class="th"><video src="${esc(r.src)}#t=0.1" muted playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video></span>
        <span class="tx">${meta(r)}</span>
      </button></li>`).join("")}</ol>` : ""}`;

  const media = box.querySelector(".feat .vc-media") as HTMLElement;
  const v = media.querySelector("video") as HTMLVideoElement;
  const btn = media.querySelector(".vc-play") as HTMLElement;
  const metaBox = media.querySelector(".vc-meta") as HTMLElement;
  const items = [...box.querySelectorAll<HTMLButtonElement>(".vline button")];

  const select = (i: number, play: boolean) => {
    const r = list[i];
    v.pause();
    v.src = r.src + (play ? "" : "#t=0.1");
    v.setAttribute("aria-label", r.title || "Resort video");
    metaBox.innerHTML = meta(r);
    items.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    if (play) start();
  };
  const start = () => {
    v.muted = false;
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  };
  v.addEventListener("play", () => { media.classList.add("playing"); btn.innerHTML = PAUSE; btn.setAttribute("aria-label", "Pause video"); });
  v.addEventListener("pause", () => { media.classList.remove("playing"); btn.innerHTML = PLAY; btn.setAttribute("aria-label", "Play video"); });
  v.addEventListener("ended", () => media.classList.remove("playing"));
  media.addEventListener("click", () => (v.paused ? start() : v.pause()));
  items.forEach((b) => b.addEventListener("click", () => {
    select(Number(b.dataset.i), true);
    if (matchMedia("(max-width:980px)").matches) media.scrollIntoView({ behavior: "smooth", block: "center" });
  }));

  io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) v.pause(); }), { threshold: 0.2 });
  io.observe(v);
  select(0, false);
}

async function load() {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/content?select=value&key=eq.reels`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
    if (!r.ok) return;
    const rows = await r.json();
    const value = rows?.[0]?.value;
    if (Array.isArray(value)) {
      try { localStorage.setItem(CACHE, JSON.stringify(value)); } catch { /* ignore */ }
      render(value);
    }
  } catch { /* offline: keep what is shown */ }
}

let cached: Reel[] | null = null;
try { cached = JSON.parse(localStorage.getItem(CACHE) || "null"); } catch { /* ignore */ }
render(Array.isArray(cached) ? cached : DEFAULT_REELS);
load();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") load(); });
