import { useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown, ArrowRight, Building2, Check, Tv, ChevronLeft, ChevronRight, Info, Mail, MessageCircle, Mic2,
  Phone, Smartphone, UtensilsCrossed, BedDouble, X,
} from "lucide-react";
import { CtaBand, PageHead } from "../components/Layout";
import { RoomCard, ReviewCard, ReelGrid } from "../components/Cards";
import { useSite } from "../site";
import { supabase, uploadMedia } from "../lib/supabase";
import {
  COUNTRYSIDE, PACKAGES_INTRO, peso,
} from "../data";


/* ================= HOME ================= */
export function Home() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  const slider = useRef<HTMLDivElement>(null);
  const slide = (d: number) => {
    const el = slider.current;
    if (el) el.scrollBy({ left: d * (el.clientWidth / 2), behavior: "smooth" });
  };
  const rslider = useRef<HTMLDivElement>(null);
  const rslide = (d: number) => {
    const el = rslider.current;
    if (el) el.scrollBy({ left: d * (el.clientWidth / 2), behavior: "smooth" });
  };
  const ticks = [
    "A tranquil haven for total relaxation",
    "A romantic escape for honeymooners",
    "A paradise for scuba divers, snorkelers, and anglers",
    "A safe, fun environment for children and non-swimmers",
    "Fascinating natural surroundings offering more than just sunshine",
    "A vibrant destination rich in culture and interest for both foreign and local tourists",
    "An ideal spot for those seeking adventure, leisure, pleasure, and fun",
  ];
  const exp = [
    { t: "Front Beach", img: P.expFrontBeach },
    { t: "Bar & Restaurant", img: P.expBar },
    { t: "Comfortable Rooms", img: P.expRooms },
    { t: "Bohol Tours", img: P.expTours },
  ];
  const pk = PACKAGES.map((p) => ({ t: p.name, s: p.items.slice(0, 4).join(" · "), img: p.photo }));
  const bento = [
    { k: "Countryside", t: "Chocolate Hills", img: P.countryChocolate, w: true },
    { k: "Countryside", t: "Philippine Tarsier Sanctuary", img: P.countryTarsier },
    { k: "Countryside", t: "Loboc River Cruise", img: P.countryLoboc },
    { k: "Panglao Island Hopping", t: "Balicasag Island and Virgin Island", img: P.countryIsland, w: true },
  ];
  const more = ["Bilar Man-Made Forest", "Baclayon Church", "Blood Compact Shrine"];

  return (
    <>
      {/* HERO */}
      <section className="hero" id="top">
        <img className="bg ken-burns" fetchPriority="high" decoding="async" src={P.hero} alt="GUGMA heart-shaped bamboo landmark framing Panglao's turquoise ocean" />
        <div className="wrap">
          <div className="grid-h">
            <div>
              <span className="badge">Panglao · Bohol</span>
              <h1>{HERO.title} <em>{HERO.accent}</em></h1>
              <p className="sub">{HERO.sub}</p>
              <div className="actions">
                <a className="btn btn-orange" href={CONTACT.messenger} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Book via Messenger</a>
                <Link className="btn btn-glass" to="/#packages">View packages <ArrowRight size={16} /></Link>
              </div>
            </div>
          </div>
        </div>
        <a className="scroll-cue" href="#about" aria-label="Scroll down">SCROLL<span className="bob"><ArrowDown size={18} /></span></a>
      </section>

      {/* ABOUT */}
      <section className="section" id="about">
        <div className="wrap split">
          <div className="collage">
            <img className="big" src={P.aboutBig} alt="Onboard Panglao Beach Resort" />
            <img className="small" src={P.aboutSmall} alt="Turquoise water in front of the resort" />
          </div>
          <div>
            <div className="eyebrow">About us</div>
            <h2 className="h-lg">A beachfront escape <em>made for real relaxation.</em></h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Are you planning to spend your holiday soaking up the sun, doing nothing, and enjoying a little freedom for a change? Discover the unique setting of Onboard Panglao Beach Resort.
            </p>
            <ul className="ticks">{ticks.map((t) => <li key={t}><Check /> {t}</li>)}</ul>
            <div className="amen">
              <span title="Serving a delicious blend of Asian and Western cuisine"><UtensilsCrossed size={15} /> Restaurant: Asian & Western</span>
              <span title="Relax with TV or sing your heart out with karaoke"><Tv size={15} /> TV & karaoke</span>
              <span title="Comfortably furnished rooms designed with extra conveniences"><BedDouble size={15} /> Comfortably furnished rooms</span>
            </div>
            <Link className="btn btn-line" to="/#resort-life">Discover more</Link>
          </div>
        </div>
      </section>

      {/* EXPERIENCE BAND */}
      <section className="why" id="resort-life">
        <div className="wrap why-in">
        <div className="left">
          <div className="eyebrow">The Onboard experience</div>
          <h2>Your getaway, <em style={{ display: "block" }}>your way.</em></h2>
          <p>Wake up to ocean air, wander out to the front beach in flip-flops, take breakfast at the beachfront restaurant, and let the day unfold. Comfortable rooms, a laid-back bar, and Bohol's countryside tours all sit one message away.</p>
          <div><a className="btn btn-white" href={CONTACT.messenger} target="_blank" rel="noreferrer">Plan your stay <ArrowRight size={16} /></a></div>
        </div>
        <div className="right four">
          {exp.map((w) => (
            <div className="wcard" key={w.t}>
              <div className="ph"><img src={w.img} alt={w.t} loading="lazy" decoding="async" /><h3>{w.t}</h3></div>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* ON THE WATER */}
      <section className="section bg-cream" id="island-hopping">
        <div className="wrap feat">
          <img className="tall" src={P.islandHopping} alt="Panglao island hopping" />
          <div>
            <div className="eyebrow">On the water</div>
            <h2 className="h-lg">Private Panglao <em>Island Hopping.</em></h2>
            <p className="lead" style={{ marginTop: 18 }}>
              Dolphin Watching · Balicasag Island · Virgin Island. The perfect spot to walk in shallow waters and take stunning photos.
            </p>
            <div className="mini">
              <div><b>Dolphin Watching</b></div>
              <div><b>Balicasag Island</b></div>
              <div><b>Virgin Island</b></div>
            </div>
            <div className="note"><Info size={18} /><span><b>Traveler tip:</b> Book a private boat or car if you need to be back by a specific time. Shared boats travel as one group — everyone waits for the slowest passengers.</span></div>
          </div>
        </div>
      </section>

      {/* ROOMS SLIDER */}
      <section className="section bg-deep" id="rates">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Rooms offer the extra conveniences that make your family's stay more enjoyable and restful</div>
              <h2 className="h-lg">Find your <em>perfect stay.</em></h2>
              <p className="lead" style={{ marginTop: 12 }}>Comfortable rooms for every budget, front beach access included.</p>
            </div>
            <div className="slider-nav">
              <button onClick={() => slide(-1)} aria-label="Previous rooms"><ChevronLeft size={20} /></button>
              <button onClick={() => slide(1)} aria-label="Next rooms"><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="slider" ref={slider}>
            {ROOMS.map((r) => <RoomCard key={r.slug} room={r} />)}
          </div>
          <p className="center muted" style={{ marginTop: 28, fontSize: 13.5 }}>
            Extra person: {EXTRA_RATES.map((e) => `${e.age.toLowerCase()} +${peso(e.ac)} AC / +${peso(e.fan)} fan`).join(" · ")} · breakfast not included for additional persons.
          </p>
          <div className="center btns" style={{ marginTop: 22, justifyContent: "center" }}>
            <a className="btn btn-orange" href={CONTACT.messenger} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Book via Messenger</a>
          </div>
        </div>
      </section>

      {/* SPECIAL PACKAGES */}
      <section className="section bg-cream" id="packages">
        <div className="wrap">
          <div className="center" style={{ marginBottom: 44 }}>
            <div className="eyebrow">Special packages</div>
            <h2 className="h-lg">Curated to keep <em>things easy.</em></h2>
            <p className="lead">{PACKAGES_INTRO}</p>
          </div>
          <div className="tiles">
            {pk.map((p) => (
              <a key={p.t} href={CONTACT.messenger} target="_blank" rel="noreferrer" className="tile">
                <img src={p.img} alt={p.t} loading="lazy" decoding="async" />
                <div className="cap"><h3>{p.t}</h3><small>{p.s}</small><div style={{ marginTop: 10 }}><span className="pill-go">View details <ArrowRight size={13} /></span></div></div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* COUNTRYSIDE BENTO */}
      <section className="section" id="countryside">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Countryside</div>
              <h2 className="h-lg">Explore Bohol's <em>Countryside.</em></h2>
              <p className="lead" style={{ marginTop: 12 }}>Six stops that make up the classic Bohol day: hills, wildlife, river and heritage.</p>
            </div>
            
          </div>
          <div className="bento">
            {bento.map((b) => (
              <div key={b.t} className={`tile ${b.w ? "w2" : ""}`}>
                <img src={b.img} alt={b.t} loading="lazy" decoding="async" />
                <div className="cap"><span className="k">{b.k}</span><h3>{b.t}</h3></div>
              </div>
            ))}
          </div>
          <div className="stops-row">
            {more.map((m) => <span key={m}><Check size={15} /> {m}</span>)}
          </div>
        </div>
      </section>

      {/* MOMENTS */}
      <section className="section" style={{ paddingTop: 0 }} id="moments">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Moments</div>
              <h2 className="h-lg">Moments worth <em>remembering.</em></h2>
              <p className="lead" style={{ marginTop: 12 }}>Small, warm scenes from around the resort, the kind guests keep going home with.</p>
            </div>
            <Link className="link" to="/gallery">See full gallery <ArrowRight size={15} /></Link>
          </div>
          <div className="mosaic">
            {GALLERY[0] && <img src={GALLERY[0].src} alt={GALLERY[0].alt} loading="lazy" decoding="async" />}
            <div className="quad">
              {GALLERY.slice(1, 5).map((g) => <img key={g.src} src={g.src} alt={g.alt} loading="lazy" decoding="async" />)}
            </div>
          </div>
        </div>
      </section>

      {/* REELS */}
      <section className="section" style={{ paddingTop: 0 }} id="videos">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Resort reels</div>
              <h2 className="h-lg">From <em>our shores.</em></h2>
            </div>
            <Link className="link" to="/videos">All videos <ArrowRight size={15} /></Link>
          </div>
          <ReelGrid reels={REELS} />
        </div>
      </section>

      {/* REVIEWS */}
      <section className="section bg-white" id="testimonials">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Guest reviews</div>
              <h2 className="h-lg">Kwento ng <em>mga bisita.</em></h2>
              <p className="lead" style={{ marginTop: 12 }}>Totoong feedback mula sa mga nakaranas ng Onboard Panglao, lokal man o dayuhan.</p>
            </div>
            <div className="slider-nav light">
              <button onClick={() => rslide(-1)} aria-label="Previous reviews"><ChevronLeft size={20} /></button>
              <button onClick={() => rslide(1)} aria-label="Next reviews"><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="slider rev-slider" ref={rslider}>{REVIEWS.map((r) => <ReviewCard key={r.name} r={r} />)}</div>
          <div className="center" style={{ marginTop: 32 }}><Link className="btn btn-line" to="/reviews#leave-review">Leave a review</Link></div>
        </div>
      </section>

      {/* OUR STORY */}
      <section className="section bg-cream" id="story">
        <div className="wrap split">
          <div>
            <div className="eyebrow">Our story</div>
            <h2 className="h-lg">Rooted in Panglao, <em>built for connection.</em></h2>
            <p className="lead" style={{ marginTop: 18 }}>Onboard began as a home welcoming friends of friends — travelers who wanted the beach without the buffet queues. Years later, that spirit hasn't changed. Every stay still feels a little like being invited over: shared meals, familiar faces at the bar, and hosts who genuinely want to know how your day went.</p>
            <p className="lead" style={{ marginTop: 14 }}>That's the Filipino hospitality we grew up with — and it's the one thing we refuse to compromise on.</p>
          </div>
          <img src={P.story} alt="Guests gathered at Onboard Panglao" />
        </div>
      </section>

      <CtaBand />
    </>
  );
}

/* ================= ROOMS ================= */
const FILTERS = [
  { id: "all", label: "All rooms", test: () => true },
  { id: "breakfast", label: "With breakfast", test: (r: any) => !!r.breakfast },
  { id: "couples", label: "Couples (2–3)", test: (r: any) => r.capacity <= 3 },
  { id: "family", label: "Families (4–6)", test: (r: any) => r.capacity >= 4 && r.capacity <= 6 },
  { id: "groups", label: "Groups", test: (r: any) => r.capacity > 6 },
  { id: "budget", label: "Under ₱2,500", test: (r: any) => r.price < 2500 },
];

export function Rooms() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  const [f, setF] = useState("all");
  const list = useMemo(() => ROOMS.filter(FILTERS.find((x) => x.id === f)!.test), [f, ROOMS]);
  return (
    <>
      <PageHead crumb="Rooms" title="Find your" accent="perfect stay." img={P.headRooms}
        lead="Rooms offer the extra conveniences that make you and your family's stay more enjoyable and restful. Front beach access included." />
      <section className="section">
        <div className="wrap">
          <div className="filters" role="group" aria-label="Filter rooms">
            {FILTERS.map((x) => (
              <button key={x.id} className={`chip ${f === x.id ? "on" : ""}`} onClick={() => setF(x.id)}>{x.label}</button>
            ))}
          </div>
          <div className="grid g3">{list.map((r) => <RoomCard key={r.slug} room={r} />)}</div>
        </div>
      </section>
      <section className="section tight bg-cream">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <div className="eyebrow">Extra guests</div>
          <h2 className="h-lg" style={{ marginBottom: 26 }}>Extra person <em>rates.</em></h2>
          <table className="table">
            <thead><tr><th>Guest</th><th>Aircon rooms</th><th>Fan room</th></tr></thead>
            <tbody>
              {EXTRA_RATES.map((e) => <tr key={e.age}><td><b>{e.age}</b></td><td>+{peso(e.ac)}</td><td>+{peso(e.fan)}</td></tr>)}
            </tbody>
          </table>
          <div className="note" style={{ marginTop: 16 }}><Info size={18} /> Breakfast is not included for extra persons.</div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

/* ================= PACKAGES ================= */
export function Packages() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  return (
    <>
      <PageHead crumb="Packages" title="Curated to keep" accent="things easy." img={P.headPackages}
        lead={PACKAGES_INTRO} />
      <section className="section">
        <div className="wrap" style={{ display: "grid", gap: 32 }}>
          {PACKAGES.map((p, i) => (
            <article key={p.slug} className="pkg">
              <div className="ph"><img src={p.photo} alt={p.name} loading="lazy" decoding="async" /></div>
              <div className="bd">
                <div className="eyebrow" style={{ margin: 0 }}>Package {i + 1}</div>
                <h2 className="h-lg" style={{ fontSize: 32 }}>{p.name}</h2>
                {p.summary && <p className="lead">{p.summary}</p>}
                {p.price && <div className="price" style={{ color: "var(--orange-2)" }}>{p.price}</div>}
                <ul className="checks">{p.items.map((it) => <li key={it}><Check size={18} /> {it}</li>)}</ul>
                {p.note && <div className="note"><Info size={18} /> {p.note}</div>}
                <div><a className="btn btn-orange" href={CONTACT.messenger} target="_blank" rel="noreferrer">View details <ArrowRight size={16} /></a></div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}

/* ================= TOURS ================= */
export function Tours() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  return (
    <>
      <PageHead crumb="Tours" title="Explore Bohol's" accent="Countryside." img={P.headTours}
        lead="Six stops that make up the classic Bohol day — hills, wildlife, river, and heritage." />
      <section className="section">
        <div className="wrap split">
          <div>
            <div className="eyebrow">Countryside</div>
            <h2 className="h-lg">Six stops. <em>Endless views.</em></h2>
            <p className="lead" style={{ marginTop: 16 }}>Six stops that make up the classic Bohol day — hills, wildlife, river, and heritage.</p>
          </div>
          <img src={P.toursHills} alt="Chocolate Hills, Bohol" />
        </div>
        <div className="wrap grid g3" style={{ marginTop: 48 }}>
          {COUNTRYSIDE.map((s, i) => (
            <div className="stop" key={s.name}>
              <span className="n">{i + 1}</span>
              <div><h3 className="h-md" style={{ fontSize: 16 }}>{s.name}</h3></div>
            </div>
          ))}
        </div>
      </section>
      <section className="section bg-cream">
        <div className="wrap feat">
          <img className="tall" src={P.toursIsland} alt="Island hopping in Panglao" />
          <div>
            <div className="eyebrow">On the water</div>
            <h2 className="h-lg">Private Panglao <em>island hopping.</em></h2>
            <p className="lead" style={{ marginTop: 16 }}>Dolphin Watching · Balicasag Island · Virgin Island — the perfect spot to walk in shallow waters and take stunning photos.</p>
            <div className="mini">
              <div><b>Dolphin Watching</b></div>
              <div><b>Balicasag Island</b></div>
              <div><b>Virgin Island</b></div>
            </div>
            <div className="note"><Info size={18} /><span><b>Traveler tip:</b> Book a private boat or car if you need to be back by a specific time. Shared boats travel as one group — everyone waits for the slowest passengers.</span></div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

/* ================= GALLERY ================= */
export function Gallery() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  const [i, setI] = useState<number | null>(null);
  const go = (d: number) => setI((v) => (v === null ? v : (v + d + GALLERY.length) % GALLERY.length));
  return (
    <>
      <PageHead crumb="Gallery" title="Moments worth" accent="remembering." img={P.headGallery}
        lead="Small, warm scenes from around the resort, the kind guests take home with them." />
      <section className="section">
        <div className="wrap masonry">
          {GALLERY.map((g, k) => (
            <button key={g.src} onClick={() => setI(k)} aria-label={`Open photo: ${g.alt}`}>
              <img src={g.src} alt={g.alt} loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      </section>
      {i !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setI(null)}>
          <img src={GALLERY[i].src} alt={GALLERY[i].alt} onClick={(e) => e.stopPropagation()} />
          <button className="x" onClick={() => setI(null)} aria-label="Close"><X /></button>
          <button className="l" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous"><ChevronLeft /></button>
          <button className="r" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next"><ChevronRight /></button>
        </div>
      )}
      <CtaBand />
    </>
  );
}

/* ================= ABOUT ================= */
export function About() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  const why = [
    "A tranquil haven for total relaxation",
    "A romantic escape for honeymooners",
    "A paradise for scuba divers, snorkelers, and anglers",
    "A safe, fun environment for children and non-swimmers",
    "Fascinating natural surroundings offering more than just sunshine",
    "A vibrant destination rich in culture and interest for both foreign and local tourists",
    "An ideal spot for those seeking adventure, leisure, pleasure, and fun",
  ];
  const amen = [
    [UtensilsCrossed, "Restaurant", "Serving a delicious blend of Asian and Western cuisine."],
    [Mic2, "Entertainment", "Relax with TV or sing your heart out with karaoke."],
    [BedDouble, "Accommodations", "Comfortably furnished rooms designed with extra conveniences to make your family's stay restful and enjoyable."],
  ];
  return (
    <>
      <PageHead crumb="About" title="A beachfront escape made for" accent="real relaxation." img={P.headAbout}
        lead="Are you planning to spend your holiday soaking up the sun, doing nothing, and enjoying a little freedom for a change?" />
      <section className="section">
        <div className="wrap split">
          <div className="collage">
            <img className="big" src={P.aboutStoryBig} alt="Guests gathered at Onboard Panglao" />
            <img className="small" src={P.aboutStorySmall} alt="Onboard Panglao" />
          </div>
          <div>
            <div className="eyebrow">Our story</div>
            <h2 className="h-lg">Rooted in Panglao, <em>built for connection.</em></h2>
            <p className="lead" style={{ marginTop: 16 }}>Onboard began as a home welcoming friends of friends: travelers who wanted the beach without the buffet queues. Years later, that spirit hasn't changed.</p>
            <p className="lead" style={{ marginTop: 14 }}>Every stay still feels a little like being invited over: shared meals, familiar faces at the bar, and hosts who genuinely want to know how your day went. That's the Filipino hospitality we grew up with — and it's the one thing we refuse to compromise on.</p>
          </div>
        </div>
      </section>
      <section className="section bg-cream">
        <div className="wrap split">
          <div>
            <div className="eyebrow">About us</div>
            <h2 className="h-lg">Discover the unique setting of <em>Onboard Panglao.</em></h2>
            <ul className="ticks">{why.map((w) => <li key={w}><Check /> {w}</li>)}</ul>
          </div>
          <img src={P.aboutWhy} alt="Onboard Panglao Beach Resort" />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="center" style={{ marginBottom: 44 }}>
            <div className="eyebrow">Amenities & dining</div>
            <h2 className="h-lg">Amenities <em>& Dining.</em></h2>
          </div>
          <div className="grid g3">
            {amen.map(([Ic, t, d]: any) => <div className="feature" key={t}><div className="ic"><Ic size={22} /></div><h3 className="h-md">{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

/* ================= REVIEWS ================= */
export function Reviews() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [stars, setStars] = useState(5);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    setBusy(true); setErr("");
    try {
      let photo: string | null = null;
      const f = d.get("photo") as File | null;
      if (f && f.size > 0) {
        if (f.size > 8 * 1024 * 1024) throw new Error("Photo is too large (max 8 MB).");
        photo = await uploadMedia(f, "review-uploads");
      }
      const { error } = await supabase.from("review_submissions").insert({
        name: String(d.get("name") || "").trim().slice(0, 80),
        location: String(d.get("from") || "").trim().slice(0, 80) || null,
        rating: stars,
        text: String(d.get("review") || "").trim().slice(0, 2000),
        photo,
      });
      if (error) throw error;
      setSent(true);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Something went wrong. Please try again or message us on Messenger.");
    } finally { setBusy(false); }
  };
  return (
    <>
      <PageHead crumb="Reviews" title="Kwento ng" accent="mga bisita." img={P.headReviews}
        lead="Totoong feedback mula sa mga nakaranas ng Onboard Panglao, lokal man o dayuhan. May masasabi ka rin ba? Ibahagi mo sa baba." />
      <section className="section">
        <div className="wrap grid g3">{REVIEWS.map((r) => <ReviewCard key={r.name} r={r} />)}</div>
      </section>
      <section className="section bg-cream" id="leave-review">
        <div className="wrap" style={{ maxWidth: 740 }}>
          <div className="eyebrow">Leave a review</div>
          <h2 className="h-lg">Ikaw naman, <em>ano'ng masasabi mo?</em></h2>
          <p className="lead" style={{ margin: "14px 0 28px" }}>Libre, walang login. Your review helps other travelers.</p>
          {sent ? (
            <div className="note"><Check size={18} /> Salamat! Your review was sent and will appear once approved.</div>
          ) : (
            <form className="form" onSubmit={submit}>
              <div className="row">
                <label>Your name<input name="name" required /></label>
                <label>Where are you from?<input name="from" placeholder="e.g. Cebu, Philippines" /></label>
              </div>
              <div className="rate" role="group" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} className={n <= stars ? "on" : ""} onClick={() => setStars(n)} aria-label={`${n} stars`}>★</button>
                ))}
              </div>
              <label>Your review<textarea name="review" rows={5} required maxLength={2000} /></label>
              <label>Maglakip ng larawan (optional)<input type="file" name="photo" accept="image/*" /></label>
              {err && <div className="note">{err}</div>}
              <div><button className="btn btn-orange" type="submit" disabled={busy}>{busy ? "Sending…" : "I-post ang review"}</button></div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

/* ================= CONTACT ================= */
export function Contact() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  const items = [
    { ic: MessageCircle, label: "Messenger", value: "Chat with us instantly", href: CONTACT.messenger, ext: true },
    { ic: Smartphone, label: "WhatsApp", value: CONTACT.phone, href: CONTACT.whatsapp, ext: true },
    { ic: Phone, label: "Call / Text", value: CONTACT.phone, href: CONTACT.phoneHref },
    { ic: Building2, label: "Company line", value: CONTACT.company, href: CONTACT.companyHref },
    { ic: Mail, label: "Email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  ];
  return (
    <>
      <PageHead crumb="Contact" title="Ready to book" accent="your getaway?" img={P.headContact}
        lead="Message us for more info — we're happy to help plan your perfect Bohol trip." />
      <section className="section">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <div className="grid" style={{ gap: 14 }}>
            {items.map(({ ic: Ic, label, value, href, ext }) => (
              <a key={label} className="contact-item" href={href} {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}>
                <span className="ic"><Ic size={22} /></span>
                <span><small>{label}</small><b>{value}</b></span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* ================= VIDEOS ================= */
export function Videos() {
  const { ROOMS, PACKAGES, GALLERY, REELS, REVIEWS, CONTACT, EXTRA_RATES, PHOTOS: P, HERO } = useSite();
  void ROOMS; void PACKAGES; void GALLERY; void REELS; void REVIEWS; void CONTACT; void EXTRA_RATES; void P; void HERO;
  return (
    <>
      <PageHead crumb="Videos" title="Watch your stay" accent="before you go." img={P.headVideos}
        lead="Real clips from Onboard Panglao and our Bohol tours. Tap any video to play it here." />
      <section className="section">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <div className="eyebrow">Resort reels</div>
              <h2 className="h-lg">From <em>our shores.</em></h2>
            </div>
          </div>
          <ReelGrid reels={REELS} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
