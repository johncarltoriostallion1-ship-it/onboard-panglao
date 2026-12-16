import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Coffee, Fan, Snowflake, Star, Users, X } from "lucide-react";
import { peso, type Reel, type Room } from "../data";

export function Carousel({ photos, alt }: { photos: string[]; alt: string }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((i + d + photos.length) % photos.length);
  return (
    <div className="carousel">
      <img src={photos[i]} alt={`${alt} photo ${i + 1}`} loading="lazy" decoding="async" />
      {photos.length > 1 && (
        <>
          <button className="cbtn prev" onClick={(e) => { e.preventDefault(); go(-1); }} aria-label="Previous photo"><ChevronLeft size={17} /></button>
          <button className="cbtn next" onClick={(e) => { e.preventDefault(); go(1); }} aria-label="Next photo"><ChevronRight size={17} /></button>
          <span className="count">{i + 1}/{photos.length}</span>
        </>
      )}
    </div>
  );
}

export function RoomCard({ room }: { room: Room }) {
  return (
    <article className="card">
      <div className="media">
        <Carousel photos={room.photos} alt={room.name} />
        <span className="ptag">{room.capacity} pax capacity</span>
      </div>
      <div className="body">
        <h3>{room.name}</h3>
        <div className="meta">
          <span><Users size={14} /> Up to {room.capacity}</span>
          <span>{room.cooling === "Fan" ? <Fan size={14} /> : <Snowflake size={14} />} {room.cooling}</span>
          <span><Coffee size={14} /> {room.breakfast ?? "No breakfast"}</span>
        </div>
        <p className="sub-line">{room.features.join(" · ")}</p>
        <div className="foot">
          <div>
            
            <div className="price">{peso(room.price)}<small>/ night</small></div>
            <div className="sub-line">{room.note}</div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Stars() {
  return (
    <div className="stars" aria-label="5 stars">
      {[0, 1, 2, 3, 4].map((k) => <Star key={k} size={16} fill="currentColor" strokeWidth={0} />)}
    </div>
  );
}

export function ReviewCard({ r }: { r: { name: string; from: string; text: string; photo?: string } }) {
  const [open, setOpen] = useState(false);
  const initials = r.name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return (
    <figure className="review">
      <Stars />
      <blockquote>“{r.text}”</blockquote>
      {r.photo && (
        <button className="photo-btn" onClick={() => setOpen(true)} aria-label="Tingnan ang larawan">
          <img src={r.photo} alt="" loading="lazy" decoding="async" /> Tingnan ang larawan
        </button>
      )}
      <figcaption className="who">
        <span className="av">{initials}</span>
        <span><b>{r.name}</b><small>{r.from}</small></span>
      </figcaption>
      {open && r.photo && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(false)}>
          <img src={r.photo} alt={`Photo from ${r.name}`} onClick={(e) => e.stopPropagation()} />
          <button className="x" onClick={() => setOpen(false)} aria-label="Close"><X /></button>
        </div>
      )}
    </figure>
  );
}

/* Reel grid — tap to play WITH sound. Only one video plays at a time (starting one pauses the others),
   so sounds never overlap. Scrolling a playing video out of view pauses it. */
export function ReelGrid({ reels }: { reels: Reel[] }) {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [playing, setPlaying] = useState<number | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (!e.isIntersecting) (e.target as HTMLVideoElement).pause(); });
    }, { threshold: 0.2 });
    refs.current.forEach((v) => v && io.observe(v));
    return () => io.disconnect();
  }, [reels]);

  const toggle = (i: number) => {
    const v = refs.current[i];
    if (!v) return;
    if (v.paused) {
      refs.current.forEach((o, k) => { if (o && k !== i) o.pause(); });
      v.muted = false;
      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    } else {
      v.pause();
    }
  };

  return (
    <div className="reels">
      {reels.map((r, i) => (
        <article className="vc" key={r.title + i}>
          <div className={`vc-media ${playing === i ? "playing" : ""}`} onClick={() => toggle(i)}>
            <video
              ref={(el) => { refs.current[i] = el; }}
              src={r.src ? r.src + "#t=0.1" : undefined} playsInline loop preload="metadata"
              onPlay={() => setPlaying(i)} onPause={() => setPlaying((p) => (p === i ? null : p))} aria-label={r.title}
            />
            <button className="vc-play" aria-label={`${playing === i ? "Pause" : "Play"} ${r.title}`} onClick={(e) => { e.stopPropagation(); toggle(i); }}>
              {playing === i
                ? <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
                : <svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5Z" /></svg>}
            </button>
          </div>
          <div className="vc-meta"><small>{r.kicker}</small><strong>{r.title}</strong><span>{r.place}</span></div>
        </article>
      ))}
    </div>
  );
}
