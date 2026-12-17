/* Guest reviews on the main site.
   - Shows the reviews approved in the admin panel (Supabase "content" row, key "reviews").
   - "Share your story" form sends a review for approval (table review_submissions). */

type Review = { name?: string; from?: string; text?: string; photo?: string; rating?: number | string };

const SB_URL = "https://azrmegimaqjzyoraotpg.supabase.co";
const SB_KEY = "sb_publishable_khJsQeb8V0rBuuTJEgdGEA_Y1eqT5yu";
const CACHE = "onboard-reviews";

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const list = document.getElementById("rev-list");
let shown = "";

function render(reviews: Review[]) {
  if (!list) return;
  const items = reviews.filter((r) => r && r.text && r.name);
  const sig = JSON.stringify(items);
  if (sig === shown || !items.length) return;
  shown = sig;
  list.innerHTML = items.map((r) => {
    const n = Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0)));
    const text = String(r.text).trim().replace(/^"+|"+$/g, "");
    return `<blockquote class="rv is-in">
      ${n ? `<span class="stars" aria-label="${n} out of 5 stars">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>` : ""}
      <p>"${esc(text)}"</p>
      ${r.photo ? `<img class="rphoto" src="${esc(r.photo)}" alt="Photo from ${esc(r.name)}" loading="lazy">` : ""}
      <footer>${esc(r.name)}${r.from ? `<span>${esc(r.from)}</span>` : ""}</footer>
    </blockquote>`;
  }).join("");
}

async function load() {
  try {
    const res = await fetch(`${SB_URL}/rest/v1/content?select=value&key=eq.reviews`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
    if (!res.ok) return;
    const value = (await res.json())?.[0]?.value;
    if (Array.isArray(value)) {
      try { localStorage.setItem(CACHE, JSON.stringify(value)); } catch { /* ignore */ }
      render(value);
    }
  } catch { /* keep what is shown */ }
}

try { const c = JSON.parse(localStorage.getItem(CACHE) || "null"); if (Array.isArray(c)) render(c); } catch { /* ignore */ }
load();

/* ---------- form ---------- */
const form = document.getElementById("rform") as HTMLFormElement | null;
const msg = document.getElementById("rmsg");
const done = document.getElementById("rdone");
let stars = 5;
const starBtns = [...document.querySelectorAll<HTMLButtonElement>(".stars-in button")];
const paint = () => starBtns.forEach((b) => { const on = Number(b.dataset.v) <= stars; b.classList.toggle("on", on); b.setAttribute("aria-checked", String(Number(b.dataset.v) === stars)); b.setAttribute("role", "radio"); });
starBtns.forEach((b) => b.addEventListener("click", () => { stars = Number(b.dataset.v); paint(); }));
paint();

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const name = String(d.get("name") || "").trim().slice(0, 80);
  const from = String(d.get("from") || "").trim().slice(0, 80);
  const text = String(d.get("review") || "").trim().slice(0, 2000);
  const file = d.get("photo") as File | null;
  const say = (t: string) => { if (msg) msg.textContent = t; };
  if (!name) return say("Please enter your name.");
  if (text.length < 5) return say("Please write a few words about your stay.");
  if (file && file.size > 8 * 1024 * 1024) return say("That photo is too large (max 8 MB).");

  const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  btn.disabled = true; btn.textContent = "Sending…"; say("");
  try {
    const { supabase, uploadMedia } = await import("./lib/supabase");
    let photo: string | null = null;
    if (file && file.size > 0) photo = await uploadMedia(file, "review-uploads");
    const { error } = await supabase.from("review_submissions").insert({ name, location: from || null, rating: stars, text, photo });
    if (error) throw error;
    form.hidden = true;
    if (done) done.hidden = false;
  } catch {
    say("Sorry, it didn't send. Please try again, or message us on Messenger.");
    btn.disabled = false; btn.textContent = "Post my review";
  }
});
