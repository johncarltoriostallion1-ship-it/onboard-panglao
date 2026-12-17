/* Guest reviews on the main site.
   - Guest reviews (table review_submissions) show right away, newest first. No approval step;
     the owner can delete spam or bad ones in Admin → Reviews.
   - Featured reviews the owner adds in the admin (content row "reviews") show after them. */

type Review = { name?: string; from?: string; location?: string; text?: string; rating?: number | string; created_at?: string };

const SB_URL = "https://azrmegimaqjzyoraotpg.supabase.co";
const SB_KEY = "sb_publishable_khJsQeb8V0rBuuTJEgdGEA_Y1eqT5yu";
const H = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` };
const CACHE = "onboard-reviews-v2";
const FIRST = 4;
const DEFAULT_FEATURED: Review[] = [
  { name: "Desislava Stoycheva", from: "Germany", text: "The place is a real paradise. Staying 2 weeks wasn't enough for me. The blue water in front of the resort, the reef and the amazing and hospitable atmosphere are amazing. Best place to see thousand of starfishes. Relaxing, swimming, snorkeling or just enjoying the evening with friends. Best place in Bohol." },
  { name: "Lanilyn Trinidad", from: "Manila, Philippines", text: "The place is so beautiful, best if you need to relax. So worth it. The beach is just a few steps from the rooms. The place is so clean, also the beach. Nice view for snorkeling. Staffs are accommodating. Best experience so far in Bohol." },
]; // reviews shown before "Show more"

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const list = document.getElementById("rev-list");
let featured: Review[] | null = null;
let guests: Review[] = [];
let expanded = false;
let shown = "";

function card(r: Review) {
  const n = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
  const text = String(r.text).trim().replace(/^"+|"+$/g, "");
  const from = r.from ?? r.location;
  return `<blockquote class="rv is-in">
    ${n ? `<span class="stars" aria-label="${n} out of 5 stars">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>` : ""}
    <p>"${esc(text)}"</p>
    <footer>${esc(r.name)}${from ? `<span>${esc(from)}</span>` : ""}</footer>
  </blockquote>`;
}

function render() {
  if (!list) return;
  const all = [...guests, ...(featured ?? DEFAULT_FEATURED)].filter((r) => r && r.text && r.name);
  if (!all.length) return; // keep the reviews written in the page
  const sig = JSON.stringify(all) + expanded;
  if (sig === shown) return;
  shown = sig;
  const visible = expanded ? all : all.slice(0, FIRST);
  list.innerHTML = visible.map(card).join("");
  let more = document.getElementById("rev-more");
  if (all.length > FIRST && !expanded) {
    if (!more) {
      const nb = document.createElement("button"); nb.type = "button"; more = nb;
      more.id = "rev-more"; more.className = "rev-more";
      more.addEventListener("click", () => { expanded = true; render(); });
      list.after(more);
    }
    more.textContent = `Show all ${all.length} reviews`;
  } else more?.remove();
}

async function load() {
  try {
    const [a, b] = await Promise.all([
      fetch(`${SB_URL}/rest/v1/content?select=value&key=eq.reviews`, { headers: H }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${SB_URL}/rest/v1/review_submissions?select=name,location,rating,text,created_at&order=created_at.desc&limit=200`, { headers: H }).then((r) => (r.ok ? r.json() : null)),
    ]);
    if (Array.isArray(a?.[0]?.value)) featured = a[0].value;
    if (Array.isArray(b)) guests = b;
    try { localStorage.setItem(CACHE, JSON.stringify({ featured, guests })); } catch { /* ignore */ }
    render();
  } catch { /* keep what is shown */ }
}

try { const c = JSON.parse(localStorage.getItem(CACHE) || "null"); if (c) { featured = c.featured; guests = c.guests || []; render(); } } catch { /* ignore */ }
load();

/* ---------- form ---------- */
const form = document.getElementById("rform") as HTMLFormElement | null;
const msg = document.getElementById("rmsg");
const done = document.getElementById("rdone");
let stars = 5;
const starBtns = [...document.querySelectorAll<HTMLButtonElement>(".stars-in button")];
const paint = () => starBtns.forEach((b) => {
  b.classList.toggle("on", Number(b.dataset.v) <= stars);
  b.setAttribute("role", "radio");
  b.setAttribute("aria-checked", String(Number(b.dataset.v) === stars));
});
starBtns.forEach((b) => b.addEventListener("click", () => { stars = Number(b.dataset.v); paint(); }));
paint();

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const say = (t: string) => { if (msg) msg.textContent = t; };
  if (String(d.get("website") || "")) return; // spam bot
  const name = String(d.get("name") || "").trim().slice(0, 80);
  const from = String(d.get("from") || "").trim().slice(0, 80);
  const text = String(d.get("review") || "").trim().slice(0, 2000);
  if (!name) return say("Please enter your name.");
  if (text.length < 5) return say("Please write a few words about your stay.");
  try {
    const last = Number(localStorage.getItem("onboard-review-sent") || 0);
    if (Date.now() - last < 2 * 60 * 1000) return say("Thanks! Please wait a couple of minutes before posting another review.");
  } catch { /* ignore */ }

  const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  btn.disabled = true; btn.textContent = "Posting…"; say("");
  try {
    const res = await fetch(`${SB_URL}/rest/v1/review_submissions`, {
      method: "POST",
      headers: { ...H, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ name, location: from || null, rating: stars, text }),
    });
    if (!res.ok) throw new Error(String(res.status));
    try { localStorage.setItem("onboard-review-sent", String(Date.now())); } catch { /* ignore */ }
    guests = [{ name, location: from, rating: stars, text, created_at: new Date().toISOString() }, ...guests];
    expanded = false; render();
    form.hidden = true;
    if (done) done.hidden = false;
    document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
    load();
  } catch {
    say("Sorry, it didn't post. Please try again, or message us on Messenger.");
    btn.disabled = false; btn.textContent = "Post my review";
  }
});
