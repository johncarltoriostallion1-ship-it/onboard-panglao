import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDown, ArrowUp, Check, ExternalLink, Image as ImageIcon, LogOut, Plus, RotateCcw, Save, Trash2, Upload, Video,
} from "lucide-react";
import { supabase, uploadMedia } from "../lib/supabase";
import { DEFAULTS, KEYS, PHOTO_SLOTS, mergeRows, onlyUploaded, type SiteData } from "../site";

/* ---------- field schema ---------- */
type FieldType = "text" | "textarea" | "number" | "image" | "video" | "strings" | "images" | "select" | "bool";
type Field = { k: string; label: string; type: FieldType; options?: string[]; hint?: string; wide?: boolean };

const SCHEMAS: Record<string, { title: string; item: string; fields: Field[]; blank: () => any; titleOf: (x: any) => string }> = {
  REELS: {
    title: "Videos (Resort reels)", item: "video",
    fields: [
      { k: "src", label: "Video file (max 50 MB)", type: "video" },
      { k: "youtube", label: "OR YouTube link — for long or big videos (no size limit). If filled, this is used instead of the file.", type: "text", wide: true },
      { k: "kicker", label: "Small label", type: "text" },
      { k: "title", label: "Title", type: "text" },
      { k: "place", label: "Location", type: "text" },
    ],
    blank: () => ({ kicker: "Resort reel", title: "New video", place: "Onboard Panglao, Bohol", src: "" }),
    titleOf: (x) => x.title,
  },
  ROOMS: {
    title: "Rooms", item: "room",
    fields: [
      { k: "name", label: "Room name", type: "text" },
      { k: "price", label: "Price per night (₱)", type: "number" },
      { k: "specs", label: "Short details (capacity, aircon, shower…)", type: "text", wide: true },
      { k: "guests", label: "Guests tag (e.g. 2 pax)", type: "text" },
      { k: "breakfast", label: "Breakfast", type: "select", options: ["Free breakfast", "No breakfast", "Without breakfast"] },
      { k: "photos", label: "Photos (first one shows first)", type: "images", wide: true },
    ],
    blank: () => ({ name: "New room", specs: "", guests: "2 pax", breakfast: "Free breakfast", price: 0, photos: [] }),
    titleOf: (x) => `${x.name} — ₱${Number(x.price || 0).toLocaleString("en-PH")}`,
  },
  PACKAGES: {
    title: "Packages", item: "package",
    fields: [
      { k: "photo", label: "Photo", type: "image" },
      { k: "name", label: "Package name", type: "text", wide: true },
      { k: "items", label: "What's included (one per line)", type: "strings", wide: true },
      { k: "note", label: "Note under the list (optional)", type: "textarea", wide: true },
    ],
    blank: () => ({ name: "New package", items: [], note: "", photo: "" }),
    titleOf: (x) => x.name,
  },
  GALLERY: {
    title: "Gallery (Moments)", item: "photo",
    fields: [
      { k: "src", label: "Photo", type: "image", wide: true },
      { k: "alt", label: "Short description", type: "text", wide: true },
    ],
    blank: () => ({ src: "", alt: "Onboard Panglao Beach Resort" }),
    titleOf: (x) => x.alt || "Photo",
  },
  REVIEWS: {
    title: "Guest reviews", item: "review",
    fields: [
      { k: "name", label: "Guest name", type: "text" },
      { k: "from", label: "Where from", type: "text" },
      { k: "rating", label: "Stars (1–5, empty = none)", type: "number" },
      { k: "text", label: "Review", type: "textarea", wide: true },
    ],
    blank: () => ({ name: "", from: "", text: "" }),
    titleOf: (x) => x.name || "Review",
  },
  EXTRA_RATES: {
    title: "Extra person rates", item: "rate",
    fields: [
      { k: "age", label: "Age group", type: "text" },
      { k: "ac", label: "Aircon rooms (+₱)", type: "number" },
      { k: "fan", label: "Fan room (+₱)", type: "number" },
    ],
    blank: () => ({ age: "", ac: 0, fan: 0 }),
    titleOf: (x) => x.age,
  },
};

const CONTACT_FIELDS: Field[] = [
  { k: "messenger", label: "Messenger link", type: "text", wide: true },
  { k: "whatsapp", label: "WhatsApp link", type: "text", wide: true },
  { k: "phone", label: "Call / Text number", type: "text" },
  { k: "company", label: "Company line", type: "text" },
  { k: "email", label: "Email", type: "text", wide: true },
  { k: "address", label: "Address", type: "text", wide: true },
  { k: "maps", label: "Google Maps link", type: "text", wide: true },
];
const HERO_FIELDS: Field[] = [
  { k: "pre", label: "Small yellow line on top", type: "text" },
  { k: "post", label: "Yellow tag below", type: "text" },
  { k: "line1", label: "Big headline — line 1", type: "text" },
  { k: "line2", label: "Big headline — line 2", type: "text" },
  { k: "sub", label: "Line under the headline", type: "textarea", wide: true },
];
const TOURS_FIELDS: Field[] = [
  { k: "stops", label: "Countryside tour stops (numbered list)", type: "strings", wide: true },
  { k: "waterTitle", label: "Island hopping — title", type: "text", wide: true },
  { k: "waterText", label: "Island hopping — text", type: "textarea", wide: true },
  { k: "tip", label: "Traveler tip (yellow box)", type: "textarea", wide: true },
];

type Tab = "REELS" | "PHOTOS" | "ROOMS" | "PACKAGES" | "TOURS" | "GALLERY" | "REVIEWS" | "CONTACT";
const TABS: { id: Tab; label: string; keys: (keyof SiteData)[] }[] = [
  { id: "REELS", label: "Videos", keys: ["REELS"] },
  { id: "PHOTOS", label: "Top & photos", keys: ["HERO", "PHOTOS"] },
  { id: "ROOMS", label: "Rooms & rates", keys: ["ROOMS", "EXTRA_RATES"] },
  { id: "PACKAGES", label: "Packages", keys: ["PACKAGES"] },
  { id: "TOURS", label: "Tours", keys: ["TOURS"] },
  { id: "GALLERY", label: "Gallery", keys: ["GALLERY"] },
  { id: "REVIEWS", label: "Reviews", keys: ["REVIEWS"] },
  { id: "CONTACT", label: "Contact", keys: ["CONTACT"] },
];

/* ================= ADMIN ROOT ================= */
export default function Admin() {
  const [session, setSession] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    document.title = "Admin Panel | Onboard Panglao";
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setIsAdmin(null); return; }
    supabase.rpc("is_admin").then(({ data, error }) => setIsAdmin(!error && data === true));
  }, [session]);

  if (!ready) return <div className="adm-center">Loading…</div>;
  if (!session) return <Login />;
  if (isAdmin === null) return <div className="adm-center">Checking access…</div>;
  if (!isAdmin) return (
    <div className="adm-center">
      <div className="adm-card" style={{ maxWidth: 440 }}>
        <h2>No admin access</h2>
        <p className="adm-muted">This account ({session.user.email}) is signed in but isn't an admin of this website.</p>
        <button className="adm-btn" onClick={() => supabase.auth.signOut()}><LogOut size={16} /> Sign out</button>
      </div>
    </div>
  );
  return <Dashboard email={session.user.email} />;
}

function Login() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true); setErr("");
    const { error } = await supabase.auth.signInWithPassword({ email: String(d.get("email")), password: String(d.get("password")) });
    if (error) setErr(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
    setBusy(false);
  };
  return (
    <div className="adm-center">
      <form className="adm-card adm-login" onSubmit={submit}>
        <div className="adm-brand"><b>Onboard Panglao</b><small>Admin Panel</small></div>
        <label>Email<input name="email" type="email" required autoComplete="username" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        {err && <div className="adm-err">{err}</div>}
        <button className="adm-btn primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <a className="adm-link" href="/">← Back to website</a>
      </form>
    </div>
  );
}

/* ================= DASHBOARD ================= */
function Dashboard({ email }: { email: string }) {
  const [tab, setTab] = useState<Tab>("REELS");
  const [saved, setSaved] = useState<SiteData | null>(null);
  const [draft, setDraft] = useState<SiteData | null>(null);
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState<any[]>([]);

  const load = async () => {
    const { data, error } = await supabase.from("content").select("key,value");
    if (error) { setMsg({ t: "Couldn't load content: " + error.message, ok: false }); return; }
    const m = mergeRows(data);
    setSaved(m); setDraft(structuredClone(m));
  };
  const loadPending = async () => {
    const { data } = await supabase.from("review_submissions").select("*").order("created_at", { ascending: false });
    setPending(data || []);
  };
  useEffect(() => { load(); loadPending(); }, []);

  const flash = (t: string, ok = true) => { setMsg({ t, ok }); window.setTimeout(() => setMsg(null), 3200); };
  const dirtyKeys = useMemo(() => {
    if (!saved || !draft) return new Set<string>();
    return new Set(Object.keys(KEYS).filter((k) => JSON.stringify((saved as any)[k]) !== JSON.stringify((draft as any)[k])));
  }, [saved, draft]);
  const tabDirty = (t: Tab) => TABS.find((x) => x.id === t)!.keys.some((k) => dirtyKeys.has(k));

  const save = async () => {
    if (!draft) return;
    const keys = TABS.find((x) => x.id === tab)!.keys;
    setSaving(true);
    const rows = keys.map((name) => {
      let value: any = (draft as any)[name];
      if (name === "PHOTOS") value = onlyUploaded(value);
      return { key: KEYS[name], value, updated_at: new Date().toISOString() };
    });
    const { error } = await supabase.from("content").upsert(rows);
    setSaving(false);
    if (error) return flash("Save failed: " + error.message, false);
    setSaved((s) => { if (!s) return s; const n: any = { ...s }; keys.forEach((k) => (n[k] = structuredClone((draft as any)[k]))); return n; });
    try { ["onboard-site-cache", "onboard-content", "onboard-reels", "onboard-reviews-v2"].forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    flash("Saved. The website is updated.");
  };
  const discard = () => setDraft((d) => {
    if (!d || !saved) return d;
    const n: any = { ...d };
    TABS.find((x) => x.id === tab)!.keys.forEach((k) => (n[k] = structuredClone((saved as any)[k])));
    return n;
  });
  const setPart = (name: keyof SiteData, v: any) => setDraft((d) => (d ? { ...d, [name]: v } : d));

  if (!draft) return <div className="adm-center">Loading…</div>;
  const isDirty = tabDirty(tab);

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-brand"><b>Onboard Panglao</b><small>Admin</small></div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => setTab(t.id)}>
              {t.label}
              {tabDirty(t.id) && <span className="dot" title="Unsaved changes" />}
              {t.id === "REVIEWS" && pending.length > 0 && <span className="count">{pending.length}</span>}
            </button>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noreferrer"><ExternalLink size={14} /> View website</a>
          <button onClick={() => supabase.auth.signOut()} title={email}><LogOut size={14} /> Sign out</button>
        </div>
      </aside>

      <main className="adm-main">
        <header className="adm-top">
          <h1>{TABS.find((t) => t.id === tab)?.label}</h1>
          <div className="adm-actions">
            {isDirty && <button className="adm-btn ghost" onClick={discard}><RotateCcw size={15} /> Undo</button>}
            <button className="adm-btn primary" onClick={save} disabled={saving || !isDirty}>
              <Save size={15} /> {saving ? "Saving…" : isDirty ? "Save changes" : "Saved"}
            </button>
          </div>
        </header>

        {tab === "REELS" && <ListEditor schema={SCHEMAS.REELS} value={draft.REELS} onChange={(v) => setPart("REELS", v)} folder="videos" />}

        {tab === "PHOTOS" && (
          <>
            <section className="adm-card">
              <h3>Top of the page (headline)</h3>
              <ObjectEditor fields={HERO_FIELDS} value={draft.HERO} onChange={(v) => setPart("HERO", v)} folder="hero" />
            </section>
            <PhotosEditor value={draft.PHOTOS} onChange={(v) => setPart("PHOTOS", v)} />
          </>
        )}

        {tab === "ROOMS" && (
          <>
            <ListEditor schema={SCHEMAS.ROOMS} value={draft.ROOMS} onChange={(v) => setPart("ROOMS", v)} folder="rooms" />
            <h2 className="adm-sub-title">Extra person rates</h2>
            <ListEditor schema={SCHEMAS.EXTRA_RATES} value={draft.EXTRA_RATES} onChange={(v) => setPart("EXTRA_RATES", v)} folder="rates" />
          </>
        )}

        {tab === "PACKAGES" && <ListEditor schema={SCHEMAS.PACKAGES} value={draft.PACKAGES} onChange={(v) => setPart("PACKAGES", v)} folder="packages" />}

        {tab === "TOURS" && <section className="adm-card"><ObjectEditor fields={TOURS_FIELDS} value={draft.TOURS} onChange={(v) => setPart("TOURS", v)} folder="tours" /></section>}

        {tab === "GALLERY" && <GalleryEditor value={draft.GALLERY} onChange={(v) => setPart("GALLERY", v)} />}

        {tab === "REVIEWS" && (
          <>
            <>
                <h2 className="adm-sub-title first">Waiting for approval{pending.length ? ` (${pending.length})` : ""}</h2>
                <Submissions
                  items={pending}
                  onApprove={async (r) => {
                    const next = [{ name: r.name, from: r.location || "", rating: r.rating, text: r.text, ...(r.photo ? { photo: r.photo } : {}) }, ...draft.REVIEWS];
                    const { error } = await supabase.from("content").upsert({ key: KEYS.REVIEWS, value: next, updated_at: new Date().toISOString() });
                    if (error) return flash("Approve failed: " + error.message, false);
                    await supabase.from("review_submissions").delete().eq("id", r.id);
                    setDraft((d) => (d ? { ...d, REVIEWS: next } : d));
                    setSaved((s) => (s ? { ...s, REVIEWS: structuredClone(next) } : s));
                    loadPending(); flash("Approved. It's now on the website.");
                  }}
                  onDelete={async (r) => {
                    if (!window.confirm(`Delete the review from ${r.name}? It won't be shown on the website. This can't be undone.`)) return;
                    await supabase.from("review_submissions").delete().eq("id", r.id);
                    loadPending(); flash("Review deleted.");
                  }}
                />
                <h2 className="adm-sub-title">On the website</h2>
              </>
            <ListEditor schema={SCHEMAS.REVIEWS} value={draft.REVIEWS} onChange={(v) => setPart("REVIEWS", v)} folder="reviews" />
          </>
        )}

        {tab === "CONTACT" && <section className="adm-card"><ObjectEditor fields={CONTACT_FIELDS} value={draft.CONTACT} onChange={(v) => setPart("CONTACT", v)} folder="contact" /></section>}
      </main>

      {msg && <div className={`adm-toast ${msg.ok ? "" : "bad"}`}>{msg.ok && <Check size={16} />} {msg.t}</div>}
    </div>
  );
}

/* ================= EDITORS ================= */
function PhotosEditor({ value, onChange }: { value: Record<string, string>; onChange: (v: Record<string, string>) => void }) {
  const groups = [...new Set(PHOTO_SLOTS.map((s) => s.group))];
  return (
    <>
      {groups.map((g) => (
        <section key={g} className="adm-card">
          <h3>{g}</h3>
          <div className="adm-photo-grid">
            {PHOTO_SLOTS.filter((s) => s.group === g).map((s) => (
              <MediaInput key={s.key} kind="image" label={s.label} value={value[s.key]} folder="photos"
                onChange={(url) => onChange({ ...value, [s.key]: url })}
                onReset={value[s.key] !== DEFAULTS.PHOTOS[s.key] ? () => onChange({ ...value, [s.key]: DEFAULTS.PHOTOS[s.key] }) : undefined}
                onDelete={value[s.key] ? () => { if (window.confirm(`Delete "${s.label}"? It will be hidden on the website after you press Save.`)) onChange({ ...value, [s.key]: "" }); } : undefined} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

function ListEditor({ schema, value, onChange, folder }: { schema: (typeof SCHEMAS)[string]; value: any[]; onChange: (v: any[]) => void; folder: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= value.length) return;
    const n = [...value]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); setOpen(j);
  };
  const remove = (i: number) => {
    if (!window.confirm(`Remove this ${schema.item}? (It's only gone for good after you press Save.)`)) return;
    onChange(value.filter((_, k) => k !== i)); setOpen(null);
  };
  return (
    <>
      <div className="adm-list">
        {value.map((x, i) => (
          <div key={i} className={`adm-item ${open === i ? "open" : ""}`}>
            <div className="adm-item-head" onClick={() => setOpen(open === i ? null : i)}>
              <Thumb x={x} />
              <b>{schema.titleOf(x) || `(${schema.item} ${i + 1})`}</b>
              <div className="adm-item-tools" onClick={(e) => e.stopPropagation()}>
                <button title="Move up" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp size={15} /></button>
                <button title="Move down" onClick={() => move(i, 1)} disabled={i === value.length - 1}><ArrowDown size={15} /></button>
                <button title="Remove" className="danger" onClick={() => remove(i)}><Trash2 size={15} /></button>
              </div>
            </div>
            {open === i && (
              <div className="adm-item-body">
                <ObjectEditor fields={schema.fields} value={x} folder={folder}
                  onChange={(nx) => onChange(value.map((y, k) => (k === i ? nx : y)))} />
              </div>
            )}
          </div>
        ))}
      </div>
      <button className="adm-btn add" onClick={() => { onChange([...value, schema.blank()]); setOpen(value.length); }}>
        <Plus size={16} /> Add {schema.item}
      </button>
    </>
  );
}

function Thumb({ x }: { x: any }) {
  const isVid = (u: string) => /\.(mp4|webm|mov)(\?|$)/i.test(u);
  const yt = (String(x.youtube || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/) || [])[1];
  if (yt) return <span className="adm-thumb"><img src={`https://i.ytimg.com/vi/${yt}/default.jpg`} alt="" /></span>;
  if (x.src && isVid(String(x.src))) return <span className="adm-thumb"><video src={x.src + "#t=0.5"} muted playsInline preload="metadata" /></span>;
  const img = x.photo || (x.photos && x.photos[0]) || x.src || "";
  return <span className="adm-thumb">{img ? <img src={img} alt="" /> : x.src === "" ? <Video size={18} /> : <ImageIcon size={18} />}</span>;
}

function ObjectEditor({ fields, value, onChange, folder }: { fields: Field[]; value: any; onChange: (v: any) => void; folder: string }) {
  const set = (k: string, v: any) => onChange({ ...value, [k]: v });
  const media = fields.filter((f) => f.type === "image" || f.type === "video");
  const rest = fields.filter((f) => !media.includes(f));
  return (
    <div className="adm-obj">
      {media.length > 0 && (
        <div className="adm-media-row">
          {media.map((f) => (
            <MediaInput key={f.k} kind={f.type as "image" | "video"} label={f.label} value={value[f.k]} folder={folder}
              onChange={(u) => set(f.k, u)} onReset={value[f.k] ? () => set(f.k, "") : undefined} resetLabel="Remove" />
          ))}
        </div>
      )}
      <div className="adm-fields">
        {rest.map((f) => (
          <div key={f.k} className={`adm-field ${f.wide ? "wide" : ""}`}>
            {f.type === "images" ? (
              <ImagesInput label={f.label} value={value[f.k] || []} folder={folder} onChange={(v) => set(f.k, v)} />
            ) : f.type === "strings" ? (
              <StringsInput label={f.label} value={value[f.k] || []} onChange={(v) => set(f.k, v)} />
            ) : f.type === "bool" ? (
              <label className="adm-check"><input type="checkbox" checked={!!value[f.k]} onChange={(e) => set(f.k, e.target.checked)} /> {f.label}</label>
            ) : f.type === "select" ? (
              <label>{f.label}
                <select value={value[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)}>
                  {f.options!.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
            ) : f.type === "textarea" ? (
              <label>{f.label}<textarea rows={3} value={value[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} /></label>
            ) : f.type === "number" ? (
              <label>{f.label}<input type="number" inputMode="numeric" value={value[f.k] ?? 0} onChange={(e) => set(f.k, e.target.value === "" ? 0 : Number(e.target.value))} /></label>
            ) : (
              <label>{f.label}
                <input value={value[f.k] ?? ""} onChange={(e) => set(f.k, f.k === "breakfast" && e.target.value === "" ? null : e.target.value)} />
              </label>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryEditor({ value, onChange }: { value: { src: string; alt: string }[]; onChange: (v: { src: string; alt: string }[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try {
      const added: { src: string; alt: string }[] = [];
      for (const f of Array.from(files)) if (f.type.startsWith("image/")) added.push({ src: await uploadMedia(f, "gallery"), alt: "Onboard Panglao Beach Resort" });
      onChange([...value, ...added]);
    } catch (x: any) { setErr(x?.message || "Upload failed."); }
    setBusy(false);
  };
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= value.length) return; const n = [...value]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <>
      <p className="adm-muted" style={{ marginBottom: 14 }}>{value.length} photos in "Moments worth remembering". Use the arrows to reorder.</p>
      <div className="adm-gallery">
        <label className="adm-gal add">
          {busy ? "Uploading…" : <><Plus size={20} /> Add photos</>}
          <input type="file" hidden multiple accept="image/*" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
        {value.map((g, i) => (
          <div key={g.src + i} className="adm-gal">
            <img src={g.src} alt="" />
            <div className="tools">
              <button onClick={() => move(i, -1)} disabled={i === 0} title="Move earlier">‹</button>
              <button onClick={() => { if (window.confirm("Remove this photo?")) onChange(value.filter((_, k) => k !== i)); }} title="Remove"><Trash2 size={13} /></button>
              <button onClick={() => move(i, 1)} disabled={i === value.length - 1} title="Move later">›</button>
            </div>
          </div>
        ))}
      </div>
      {err && <div className="adm-err">{err}</div>}
    </>
  );
}

function MediaInput({ kind, label, value, onChange, folder, onReset, resetLabel = "Use original", onDelete }: {
  kind: "image" | "video"; label: string; value?: string; onChange: (url: string) => void; folder: string; onReset?: () => void; resetLabel?: string; onDelete?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pick = async (file?: File | null) => {
    if (!file) return;
    if (kind === "video" && !file.type.startsWith("video/")) return setErr("Please choose a video file (.mp4).");
    if (kind === "image" && !file.type.startsWith("image/")) return setErr("Please choose a photo.");
    if (file.size > 50 * 1024 * 1024) return setErr("File is too big (max 50 MB).");
    setBusy(true); setErr("");
    try { onChange(await uploadMedia(file, folder)); } catch (x: any) { setErr(x?.message || "Upload failed."); }
    setBusy(false);
  };
  return (
    <div className="adm-media">
      <span className="adm-label">{label}</span>
      <div className={`adm-preview ${kind}`}>
        {value ? (kind === "video" ? <video src={value} muted loop playsInline autoPlay /> : <img src={value} alt="" />)
          : <span className="adm-muted">{kind === "video" ? <Video size={20} /> : <ImageIcon size={20} />}</span>}
        {busy && <span className="adm-busy">Uploading…</span>}
      </div>
      <div className="adm-media-actions">
        <label className="adm-btn small">
          <Upload size={13} /> {value ? "Replace" : "Upload"}
          <input type="file" hidden accept={kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/*"} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        {onReset && <button className="adm-btn small ghost" onClick={onReset}>{resetLabel}</button>}
        {onDelete && <button className="adm-btn small ghost danger-text" onClick={onDelete} title="Delete"><Trash2 size={13} /> Delete</button>}
      </div>
      {err && <div className="adm-err">{err}</div>}
    </div>
  );
}

function ImagesInput({ label, value, onChange, folder }: { label: string; value: string[]; onChange: (v: string[]) => void; folder: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) { if (f.type.startsWith("image/")) urls.push(await uploadMedia(f, folder)); }
      onChange([...value, ...urls]);
    } catch (x: any) { setErr(x?.message || "Upload failed."); }
    setBusy(false);
  };
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= value.length) return; const n = [...value]; [n[i], n[j]] = [n[j], n[i]]; onChange(n); };
  return (
    <div className="adm-media">
      <span className="adm-label">{label}</span>
      <div className="adm-images">
        {value.map((u, i) => (
          <div key={u + i} className="adm-img">
            <img src={u} alt="" />
            {i === 0 && <span className="cover">Cover</span>}
            <div className="tools">
              <button onClick={() => move(i, -1)} disabled={i === 0} title="Move left">‹</button>
              <button onClick={() => onChange(value.filter((_, k) => k !== i))} title="Remove"><Trash2 size={13} /></button>
              <button onClick={() => move(i, 1)} disabled={i === value.length - 1} title="Move right">›</button>
            </div>
          </div>
        ))}
        <label className="adm-img add">
          {busy ? "Uploading…" : <><Plus size={18} /> Add photos</>}
          <input type="file" hidden multiple accept="image/*" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      </div>
      {err && <div className="adm-err">{err}</div>}
    </div>
  );
}

function StringsInput({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="adm-media">
      <span className="adm-label">{label}</span>
      <div className="adm-strings">
        {value.map((s, i) => (
          <div key={i} className="row">
            <input value={s} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
            <button className="adm-btn small ghost" onClick={() => onChange(value.filter((_, k) => k !== i))} title="Remove"><Trash2 size={13} /></button>
          </div>
        ))}
        <button className="adm-btn small" onClick={() => onChange([...value, ""])}><Plus size={13} /> Add line</button>
      </div>
    </div>
  );
}

function Submissions({ items, onApprove, onDelete }: { items: any[]; onApprove: (r: any) => void; onDelete: (r: any) => void }) {
  if (!items.length) return <div className="adm-card adm-muted">No new reviews right now. When a guest posts a review on the website, it waits here until you approve it.</div>;
  return (
    <div className="adm-list">
      {items.map((r) => (
        <div key={r.id} className="adm-card adm-sub">
          <div className="adm-sub-head">
            <b>{r.name}</b> <span className="adm-muted">{r.location}</span>
            <span className="stars">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
            <span className="adm-muted">{new Date(r.created_at).toLocaleString("en-PH")}</span>
          </div>
          <p>{r.text}</p>
          {r.photo && <a href={r.photo} target="_blank" rel="noreferrer"><img src={r.photo} alt="" className="adm-sub-photo" /></a>}
          <div className="adm-actions">
            <button className="adm-btn primary" onClick={() => onApprove(r)}><Check size={15} /> Approve & show on website</button>
            <button className="adm-btn danger" onClick={() => onDelete(r)}><Trash2 size={15} /> Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}
