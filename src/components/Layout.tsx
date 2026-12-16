import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowUp, Menu, MessageCircle, X } from "lucide-react";
import { useSite } from "../site";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/packages", label: "Packages" },
  { to: "/rooms", label: "Rooms" },
  { to: "/tours", label: "Tours" },
  { to: "/gallery", label: "Gallery" },
  { to: "/videos", label: "Videos" },
  { to: "/reviews", label: "Reviews" },
  { to: "/contact", label: "Contact" },
];

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Onboard Panglao home" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      <b>Onboard Panglao</b>
      <small>Beach Resort</small>
    </Link>
  );
}

/* Scroll-reveal like the live site: fade + blur + slide/scale, staggered */
const AUTO: [string, string][] = [
  [".split > :first-child, .feat > :first-child, .why .left", "reveal-left"],
  [".split > :last-child, .feat > :last-child, .why .right", "reveal-right"],
  [".tile, .grid > .review, .step, .stop, .contact-item, .pkg, .masonry button, .mosaic > img, .mosaic .quad img, .grid > .card, .grid > .feature", "reveal-scale"],
  [".sec-head, .center, .page-head .wrap > *, .hero .grid-h > div:first-child > *, .slider, .reels, .stops-row, .contact-row, .bigcta > div > *, .filters, .table, .note, form", "reveal"],
];
const REVEAL_CLS = ["reveal", "reveal-left", "reveal-right", "reveal-scale"];

function useReveal(key: string) {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const noIO = typeof IntersectionObserver === "undefined";
    const io = noIO ? null : new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("reveal-in"); io!.unobserve(e.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    const tag = () => {
      for (const [sel, cls] of AUTO) {
        main.querySelectorAll<HTMLElement>(sel).forEach((el) => {
          if (el.dataset.rv) return;
          if (REVEAL_CLS.some((c) => el.parentElement?.closest("." + c))) { el.dataset.rv = "skip"; return; }
          el.dataset.rv = "1";
          if (reduce || noIO) return;
          const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => (c as HTMLElement).matches(sel)) : [];
          const i = Math.max(0, sibs.indexOf(el));
          const step = cls === "reveal-scale" ? 80 : 80;
          let delay = Math.min(i * step, 560);
          if (cls === "reveal-right") delay = 120;
          el.style.transitionDelay = `${delay}ms`;
          el.classList.add(cls);
        });
      }
      // (re)observe every tagged element that hasn't appeared yet — safe to call repeatedly
      if (io) main.querySelectorAll('[data-rv="1"]:not(.reveal-in)').forEach((el) => io.observe(el));
    };
    tag();
    const mo = new MutationObserver(tag);
    mo.observe(main, { childList: true, subtree: true });
    // safety net: never leave content hidden
    const fallback = window.setTimeout(() => {
      main.querySelectorAll('[data-rv="1"]:not(.reveal-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("reveal-in");
      });
    }, 1500);
    return () => { mo.disconnect(); io?.disconnect(); window.clearTimeout(fallback); };
  }, [key]);
}

export default function Layout() {
  const { CONTACT } = useSite();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();
  useReveal(pathname);
  useEffect(() => {
    setOpen(false);
    if (hash) {
      // Smooth-scroll to the section, then correct the landing spot if photos above it finished loading mid-scroll
      const id = hash.slice(1);
      const target = () => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY - 90 : null;
      };
      const timers: number[] = [];
      timers.push(window.setTimeout(() => { const t = target(); if (t !== null) window.scrollTo({ top: t, behavior: "smooth" }); }, 60));
      for (const ms of [900, 1600, 2400]) {
        timers.push(window.setTimeout(() => {
          const t = target();
          if (t !== null && Math.abs(t - window.scrollY) > 12) window.scrollTo({ top: t, behavior: "smooth" });
        }, ms));
      }
      return () => timers.forEach((x) => window.clearTimeout(x));
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname, hash]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header className={`header ${scrolled ? "scrolled" : ""}`}>
        <div className="bar">
          <Brand />
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"}>{n.label}</NavLink>
            ))}
          </nav>
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <nav className="mobile-nav" aria-label="Mobile">
            {NAV.map((n, i) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"} style={{ animationDelay: `${60 + i * 45}ms` }}>{n.label}</NavLink>
            ))}
          </nav>
        )}
      </header>

      <main key={pathname} className="page-in">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="cols">
            <div>
              <Brand />
              <p style={{ marginTop: 18, maxWidth: 300 }}>
                Your affordable, hassle-free beachfront escape: front beach, bar & restaurant, rooms, and Bohol tours. Panglao · Bohol.
              </p>
            </div>
            <div>
              <h4>Explore</h4>
              <ul>
                {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <h4>Panglao · Bohol</h4>
              <ul>
                <li><Link to="/#resort-life">Experience</Link></li>
                <li><Link to="/#packages">Packages</Link></li>
              </ul>
            </div>
            <div>
              <h4>Contact</h4>
              <ul>
                <li><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
                <li><a href={CONTACT.companyHref}>{CONTACT.company}</a></li>
                <li><a href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a></li>
                <li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
                <li><a href={CONTACT.messenger} target="_blank" rel="noreferrer">Messenger</a></li>
                <li>Panglao · Bohol</li>
              </ul>
            </div>
          </div>
          <div className="bottom">
            <span>© {new Date().getFullYear()} Onboard Panglao Beach Resort. All rights reserved.</span>
            <a href="/admin">Admin Panel</a>
          </div>
        </div>
      </footer>

      <div className="fab">
        <button className="up" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"><ArrowUp size={20} /></button>
      </div>
    </>
  );
}

export function PageHead({ crumb, title, accent, lead, img }: { crumb: string; title: ReactNode; accent?: string; lead?: string; img?: string }) {
  const { PHOTOS } = useSite();
  return (
    <section className="page-head">
      <img className="bg" src={img ?? PHOTOS.hero} alt="" fetchPriority="high" decoding="async" />
      <div className="wrap">
        <div className="crumbs"><Link to="/">Home</Link> / {crumb}</div>
        <h1 className="h-xl">{title}{accent && <> <em>{accent}</em></>}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </section>
  );
}

export function CtaBand({ img }: { img?: string }) {
  const { CONTACT, PHOTOS } = useSite();
  return (
    <section className="section tight" id="contact">
      <div className="wrap">
        <div className="bigcta">
          <img src={img ?? PHOTOS.contactBg} alt="" loading="lazy" decoding="async" />
          <div>
            <div className="eyebrow" style={{ color: "var(--orange)" }}>Get in touch</div>
            <h2>Ready to book <em style={{ display: "block" }}>your getaway?</em></h2>
            <p>Message us for more info. We're happy to help plan your perfect Bohol trip.</p>
            <div className="btns">
              <a className="btn btn-orange" href={CONTACT.messenger} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Messenger</a>
              <a className="btn btn-glass" href={CONTACT.whatsapp} target="_blank" rel="noreferrer"><span className="dot" /> WhatsApp</a>
            </div>
          </div>
        </div>
        <div className="contact-row">
          <div><small>Call / Text</small><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></div>
          <div><small>Company line</small><a href={CONTACT.companyHref}>{CONTACT.company}</a></div>
          <div><small>Email</small><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></div>
          <div><small>Messenger</small><a href={CONTACT.messenger} target="_blank" rel="noreferrer">Chat with us instantly</a></div>
        </div>
      </div>
    </section>
  );
}
