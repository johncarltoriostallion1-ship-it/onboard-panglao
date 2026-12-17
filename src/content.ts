/* Applies the admin panel's saved content to the page.
   index.html already contains the original content, so only parts that were changed in the
   admin are replaced. Also handles the room photo arrows. */

import type { Contact, Hero, Package, Photo, Rate, Room, Tours } from "./site";

const SB_URL = "https://azrmegimaqjzyoraotpg.supabase.co";
const SB_KEY = "sb_publishable_khJsQeb8V0rBuuTJEgdGEA_Y1eqT5yu";
const CACHE = "onboard-content";
const KEYS = ["page_photos", "page_hero", "page_rooms", "page_extra", "page_packages", "page_tours", "page_gallery", "page_contact"];

const esc = (s: unknown = "") => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const peso = (n: unknown) => "₱" + Number(n || 0).toLocaleString("en-PH");
const $ = (id: string) => document.getElementById(id);
const digits = (s: string) => s.replace(/[^\d+]/g, "");
let applied = "";

/* ---------- room photo arrows (works for original and admin rooms) ---------- */
document.addEventListener("click", (e) => {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>(".ph-nav");
  if (!btn) return;
  const box = btn.closest<HTMLElement>(".room-ph");
  const list = (box?.dataset.photos || "").split(",").filter(Boolean);
  if (!box || list.length < 2) return;
  const i = ((Number(box.dataset.i || 0) + (btn.classList.contains("prev") ? -1 : 1)) % list.length + list.length) % list.length;
  box.dataset.i = String(i);
  box.querySelector("img")!.src = list[i];
  const cnt = box.querySelector(".ph-count");
  if (cnt) cnt.textContent = `${i + 1} / ${list.length}`;
});

/* ---------- apply ---------- */
function apply(data: Record<string, any>) {
  const sig = JSON.stringify(data);
  if (sig === applied) return;
  applied = sig;

  const photos = data.page_photos as Record<string, string> | undefined;
  if (photos) for (const [slot, url] of Object.entries(photos)) {
    document.querySelectorAll<HTMLElement>(`[data-photo="${slot}"]`).forEach((el) => {
      if (el instanceof HTMLSourceElement) { if (url) el.srcset = url; else el.remove(); return; }
      const img = el as HTMLImageElement;
      if (url) { img.src = url; img.hidden = false; } else img.hidden = true;
    });
  }

  const hero = data.page_hero as Partial<Hero> | undefined;
  const tours = data.page_tours as Partial<Tours> | undefined;
  document.querySelectorAll<HTMLElement>("[data-t]").forEach((el) => {
    const [group, k] = el.dataset.t!.split(".");
    const src = group === "hero" ? hero : group === "tours" ? tours : undefined;
    const v = (src as any)?.[k];
    if (typeof v === "string") { el.textContent = v; el.hidden = v.trim() === ""; }
  });

  const rooms = data.page_rooms as Room[] | undefined;
  if (Array.isArray(rooms) && $("rooms-grid")) {
    $("rooms-grid")!.innerHTML = rooms.map((r) => {
      const ph = (r.photos || []).filter(Boolean);
      const many = ph.length > 1;
      const yes = /free/i.test(r.breakfast || "");
      return `<article class="room rv is-in">
        <div class="room-ph"${many ? ` data-photos="${esc(ph.join(","))}"` : ""}>${ph[0] ? `<img src="${esc(ph[0])}" loading="lazy" alt="${esc(r.name)}">` : ""}${many ? `<button class="ph-nav prev" type="button" aria-label="Previous photo of ${esc(r.name)}">&lsaquo;</button><button class="ph-nav next" type="button" aria-label="Next photo of ${esc(r.name)}">&rsaquo;</button><span class="ph-count">1 / ${ph.length}</span>` : ""}</div>
        <div><h3>${esc(r.name)}</h3>${r.specs ? `<p class="specs">${esc(r.specs)}</p>` : ""}<ul class="tags">${r.guests ? `<li>${esc(r.guests)}</li>` : ""}${r.breakfast ? `<li${yes ? ' class="yes"' : ""}>${esc(r.breakfast)}</li>` : ""}</ul></div>
        <p class="price"><b>${peso(r.price)}</b>per night</p>
      </article>`;
    }).join("");
  }

  const extra = data.page_extra as Rate[] | undefined;
  if (Array.isArray(extra) && $("extra-body")) {
    $("extra-body")!.innerHTML = extra.map((x) => `<tr><th scope="row">${esc(x.age)}</th><td>+${peso(x.ac)}</td><td>+${peso(x.fan)}</td></tr>`).join("");
  }

  const pk = data.page_packages as Package[] | undefined;
  if (Array.isArray(pk) && $("pk-grid")) {
    $("pk-grid")!.innerHTML = pk.map((p) => `<article class="pk rv is-in${p.photo ? "" : " no-ph"}">
      ${p.photo ? `<img src="${esc(p.photo)}" loading="lazy" alt="${esc(p.name)}">` : ""}
      <div><h3>${esc(p.name)}</h3>${(p.items || []).length ? `<ul>${p.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}${p.note ? `<p>${esc(p.note)}</p>` : ""}</div>
    </article>`).join("");
  }

  if (tours && Array.isArray(tours.stops) && $("route")) {
    $("route")!.innerHTML = tours.stops.filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join("");
  }

  const gal = data.page_gallery as Photo[] | undefined;
  if (Array.isArray(gal) && $("wall")) {
    $("wall")!.innerHTML = gal.filter((g) => g && g.src).map((g) => `<img src="${esc(g.src)}" loading="lazy" alt="${esc(g.alt || "Onboard Panglao Beach Resort")}">`).join("");
  }

  const c = data.page_contact as Partial<Contact> | undefined;
  if (c) {
    const href: Record<string, string | undefined> = {
      messenger: c.messenger, whatsapp: c.whatsapp, maps: c.maps,
      phone: c.phone ? "tel:" + digits(c.phone) : undefined,
      company: c.company ? "tel:" + digits(c.company) : undefined,
      email: c.email ? "mailto:" + c.email : undefined,
    };
    document.querySelectorAll<HTMLAnchorElement>("[data-c]").forEach((a) => {
      const v = href[a.dataset.c!];
      if (v !== undefined) { if (v && v !== "tel:" && v !== "mailto:") { a.href = v; a.hidden = false; } else if (a.closest(".ways")) a.hidden = true; }
    });
    document.querySelectorAll<HTMLElement>("[data-ct]").forEach((el) => {
      const v = (c as any)[el.dataset.ct!];
      if (typeof v === "string" && v) el.textContent = v;
    });
  }
}

async function load() {
  try {
    const res = await fetch(`${SB_URL}/rest/v1/content?select=key,value&key=in.(${KEYS.join(",")})`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
    if (!res.ok) return;
    const rows: { key: string; value: unknown }[] = await res.json();
    const data = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    try { localStorage.setItem(CACHE, JSON.stringify(data)); } catch { /* ignore */ }
    apply(data);
  } catch { /* offline: keep what is shown */ }
}

try { const c = JSON.parse(localStorage.getItem(CACHE) || "null"); if (c) apply(c); } catch { /* ignore */ }
load();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") load(); });
