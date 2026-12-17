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
let io: IntersectionObserver | null = null;
let current = "";

function render(reels: Reel[]) {
  if (!box) return;
  const list = reels.filter((r) => r && r.src);
  const sig = JSON.stringify(list);
  if (sig === current) return;
  current = sig;
  const section = document.getElementById("videos");
  if (section) section.hidden = list.length === 0;
  box.dataset.n = String(Math.min(list.length, 5));
  box.style.setProperty("--cols", String(list.length >= 5 ? 4 : Math.max(1, list.length)));
  box.innerHTML = list.map((r, i) => `
    <article class="vc">
      <div class="vc-media" data-i="${i}">
        <video src="${esc(r.src)}#t=0.1" playsinline loop preload="metadata" aria-label="${esc(r.title)}"></video>
        <button class="vc-play" type="button" aria-label="Play ${esc(r.title)}">${PLAY}</button>
        <div class="vc-meta">${r.kicker ? `<small>${esc(r.kicker)}</small>` : ""}${r.title ? `<b>${esc(r.title)}</b>` : ""}${r.place ? `<span>${esc(r.place)}</span>` : ""}</div>
      </div>
    </article>`).join("");

  const vids = [...box.querySelectorAll("video")];
  io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) (e.target as HTMLVideoElement).pause(); }), { threshold: 0.2 });
  vids.forEach((v) => {
    io!.observe(v);
    const media = v.parentElement!;
    const btn = media.querySelector(".vc-play")!;
    const title = v.getAttribute("aria-label") || "";
    v.addEventListener("play", () => { media.classList.add("playing"); btn.innerHTML = PAUSE; btn.setAttribute("aria-label", "Pause " + title); });
    v.addEventListener("pause", () => { media.classList.remove("playing"); btn.innerHTML = PLAY; btn.setAttribute("aria-label", "Play " + title); });
    media.addEventListener("click", () => {
      if (v.paused) {
        vids.forEach((o) => { if (o !== v) o.pause(); });
        v.muted = false;
        v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
      } else v.pause();
    });
  });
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
