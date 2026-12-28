"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  MAP,
  alsoBuilt,
  builtApps,
  chapters,
  filmStills,
  howIWork,
  nextUp,
  posters,
  soundtrack,
  MUSIC_BASE,
  type ChapterId,
} from "@/data/story";
import { books, identity, papers, reel } from "@/data/cv";

const YT = "https://www.youtube.com/@thereflectivefootball";

// In the order of `books` in cv.ts.
const BOOK_COVERS = [
  "/covers/smudge-on-the-canvas.svg",
  "/covers/cold-war-in-your-head.svg",
  "/covers/perspectives-melo-or-cypher.svg",
];
const BOOK_LINES = [
  "From the cushion economy to the reflective path. Kindle.",
  "The actual divide, from hunter-gatherers to now. Kindle.",
  "100 quotes. Can a machine improve one? Kindle.",
];
const IG = "https://www.instagram.com/thereflectivefootball";

function Next({ label }: { label: string }) {
  return (
    <p className="st-next" aria-hidden="true">
      <span>Next</span> {label}
      <svg viewBox="0 0 24 24" width="18" height="18">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </p>
  );
}

export function ScrollStory() {
  const feed = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState<ChapterId>("open");
  const [muted, setMuted] = useState(true);
  const [begun, setBegun] = useState(false);
  const [track, setTrack] = useState(0);
  const decks = [useRef<HTMLAudioElement>(null), useRef<HTMLAudioElement>(null)];
  const live = useRef(0); // which deck is playing
  const fading = useRef(false);
  const phase = useRef<"gate" | "film" | "music">("gate");
  const openVideo = useRef<HTMLVideoElement>(null);
  const [inFilm, setInFilm] = useState(false);
  const [idle, setIdle] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [moved, setMoved] = useState(false);
  const hasMusic = MUSIC_BASE !== "";
  const FADE = 4; // seconds of crossfade between songs
  const VOL = 0.7;

  const srcOf = (i: number) => `${MUSIC_BASE.replace(/\/$/, "")}/${soundtrack[i].file}`;

  const ramp = (a: HTMLAudioElement, to: number, done?: () => void) => {
    const from = a.volume;
    const t0 = performance.now();
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / (FADE * 1000));
      a.volume = from + (to - from) * k;
      if (k < 1) requestAnimationFrame(tick);
      else done?.();
    };
    requestAnimationFrame(tick);
  };

  const startTrack = (i: number, fadeIn: boolean) => {
    const a = decks[live.current].current;
    if (!a || !hasMusic) return;
    a.src = srcOf(i);
    a.volume = fadeIn ? 0 : VOL;
    a.play().catch(() => {});
    if (fadeIn) ramp(a, VOL);
  };

  // The song plays through whatever is on screen. Only near its end does the
  // next one fade in over it.
  const onTime = () => {
    const a = decks[live.current].current;
    if (!a || fading.current || !a.duration) return;
    if (a.duration - a.currentTime > FADE) return;
    fading.current = true;
    const next = (track + 1) % soundtrack.length;
    ramp(a, 0, () => a.pause());
    live.current = 1 - live.current;
    setTrack(next);
    startTrack(next, true);
    setTimeout(() => { fading.current = false; }, FADE * 1000 + 200);
  };

  // The playlist starts once the opening film has ended, or once they scroll past it.
  const startMusic = () => {
    if (phase.current === "music") return;
    phase.current = "music";
    setInFilm(false);
    const v = openVideo.current;
    if (v) { v.muted = true; v.loop = true; }
    if (!muted) startTrack(0, true);
  };

  const startMusicRef = useRef(startMusic);
  startMusicRef.current = startMusic;

  const begin = () => {
    setBegun(true);
    setMuted(false);
    phase.current = "film";
    setInFilm(true);
    // unlock both music decks inside this tap, so phones let them play later
    if (hasMusic) {
      decks.forEach((d, i) => {
        const a = d.current;
        if (!a) return;
        a.src = srcOf(i);
        a.muted = true;
        a.play().then(() => { a.pause(); a.muted = false; }).catch(() => { a.muted = false; });
      });
    }
    const v = openVideo.current;
    if (v) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      v.loop = false;
      v.currentTime = 0;
      v.muted = false; // the opening film plays with its own soundtrack
      v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
    }
  };

  useEffect(() => {
    const root = feed.current;
    if (!root) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const screens = [...root.querySelectorAll<HTMLElement>(".st-s")];

    const load = (v: HTMLVideoElement | null) => {
      if (v && !v.src && v.dataset.src) v.src = v.dataset.src;
    };

    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const s = e.target as HTMLElement;
          const v = s.querySelector("video");
          if (e.isIntersecting && e.intersectionRatio > 0.6) {
            setChapter(s.dataset.chapter as ChapterId);
            if (s.dataset.chapter !== "open" && phase.current === "film") startMusicRef.current();
            s.classList.add("is-in");
            const i = screens.indexOf(s);
            load(screens[i + 1]?.querySelector("video") ?? null);
            if (v && v !== openVideo.current) {
              load(v);
              v.muted = true;
              if (!still.matches) v.play().catch(() => {});
            } else if (v && phase.current !== "film") {
              load(v);
              if (!still.matches) v.play().catch(() => {});
            }
          } else if (v && e.intersectionRatio < 0.3 && !(v === openVideo.current && phase.current === "film" && e.isIntersecting)) {
            v.pause();
          }
        }
      },
      { root, threshold: [0, 0.3, 0.61] },
    );
    screens.forEach((s) => seen.observe(s));

    const onKey = (e: KeyboardEvent) => {
      const d = ({ ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 } as Record<string, number>)[e.key];
      if (!d) return;
      e.preventDefault();
      root.scrollBy({ top: d * root.clientHeight, behavior: still.matches ? "auto" : "smooth" });
    };
    addEventListener("keydown", onKey);

    // the scroll reminder: shows after a few seconds still, hides on any move
    let t = 0;
    const wait = () => {
      setIdle(false);
      clearTimeout(t);
      t = window.setTimeout(() => setIdle(true), 3500);
      setAtEnd(root.scrollTop + root.clientHeight >= root.scrollHeight - 8);
      if (root.scrollTop > root.clientHeight * 0.25) setMoved(true);
    };
    root.addEventListener("scroll", wait, { passive: true });
    wait();
    return () => {
      seen.disconnect();
      removeEventListener("keydown", onKey);
      root.removeEventListener("scroll", wait);
      clearTimeout(t);
    };
  }, []);

  const toggleSound = () => {
    const m = !muted;
    setMuted(m);
    if (phase.current === "film") {
      const v = openVideo.current;
      if (v) v.muted = m;
      return;
    }
    const a = decks[live.current].current;
    if (!a || !hasMusic) return;
    if (m) a.pause();
    else if (a.src && a.currentTime > 0) a.play().catch(() => {});
    else startTrack(track, true);
  };

  const jump = (id: ChapterId) => {
    const t = feed.current?.querySelector<HTMLElement>(`[data-chapter="${id}"]`);
    t?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="st">
      <div className="st-top">
        <a href="#open" className="st-mark" onClick={(e) => { e.preventDefault(); jump("open"); }}>
          W. Melo Doumani
        </a>
        {begun && (inFilm || hasMusic) ? (
          <button type="button" className="st-snd" aria-pressed={!muted} onClick={toggleSound}>
            <span className="st-eq" aria-hidden="true" data-on={!muted && hasMusic} />
            <span className="st-np">
              {inFilm
                ? muted
                  ? "Film sound off"
                  : "Film sound on"
                : hasMusic
                  ? muted
                    ? "Music off"
                    : `${soundtrack[track].title} · ${soundtrack[track].by}`
                  : "Music coming"}
            </span>
          </button>
        ) : null}
      </div>

      <audio ref={decks[0]} onTimeUpdate={onTime} preload="none" />
      <audio ref={decks[1]} onTimeUpdate={onTime} preload="none" />

      {!begun ? (
        <div className="st-gate">
          <p className="st-kick">A short film about my work</p>
          <button type="button" className="st-begin" onClick={begin} autoFocus>
            Tap to begin
          </button>
          {hasMusic ? <p className="st-small">With music.</p> : null}
          <p className="st-gate-hint" aria-hidden="true">
            Then scroll for more
            <span className="st-arrow" />
          </p>
        </div>
      ) : null}
      <nav className="st-dots" aria-label="Chapters">
        {chapters.map((c) => (
          <button
            key={c.id}
            type="button"
            className="st-dot"
            aria-current={chapter === c.id ? "step" : undefined}
            onClick={() => jump(c.id)}
          >
            <span>{c.label}</span>
          </button>
        ))}
      </nav>

      {begun && !moved ? (
        <button
          type="button"
          className="st-hint"
          onClick={() => feed.current?.scrollBy({ top: feed.current.clientHeight, behavior: "smooth" })}
        >
          Scroll for more
          <span className="st-arrow" aria-hidden="true" />
        </button>
      ) : null}

      {begun && moved && idle && !atEnd && !inFilm ? (
        <button
          type="button"
          className="st-cue"
          onClick={() => feed.current?.scrollBy({ top: feed.current.clientHeight, behavior: "smooth" })}
        >
          <span className="st-cue-mouse" aria-hidden="true"><i /></span>
          Scroll to keep going
        </button>
      ) : null}

      <main ref={feed} className="st-feed" id="main">
        {/* OPENING */}
        <section className={`st-s st-open${inFilm ? " is-film" : ""}`} data-chapter="open" id="open" aria-label="Opening">
          <div className="st-fill" aria-hidden="true" style={{ backgroundImage: `url(${reel.image})` }} />
          <video
            ref={openVideo}
            className="st-bgv"
            loop
            muted
            playsInline
            preload="metadata"
            poster={reel.image}
            data-src={reel.video}
            onEnded={startMusic}
          />
          <div className="st-shade" />
          <h1 className="st-sr">W. Melo Doumani</h1>
          <Next label="The fan" />
        </section>

        {/* THE FAN */}
        <section className="st-s st-text" data-chapter="fan" aria-label="The fan">
          <div className="st-mid">
            <p className="st-kick">Chapter one</p>
            <h2 className="st-h2">The fan</h2>
            <p className="st-body">Before the writing, the films and the apps, I was a fan. Everything since started there.</p>
            <p className="st-body">Win or lose, the match was never the whole story. The room was.</p>
            <p className="st-body">I always watched the people watching. That is the story I kept coming back to.</p>
          </div>
          <Next label="The writer" />
        </section>

        {/* THE WRITER */}
        <section className="st-s st-text" data-chapter="writer" aria-label="The writer">
          <div className="st-mid">
            <p className="st-kick">Chapter two · 2006 onwards</p>
            <h2 className="st-h2">The writer</h2>
            <p className="st-big"><b>8,000+</b> pieces on football.</p>
            <ul className="st-mast" aria-label="Published in">
              <li className="st-mast-a">Arab News</li>
              <li className="st-mast-b">The Watch Post</li>
              <li className="st-mast-c">Meer</li>
            </ul>
            <p className="st-body">Twenty years of match analysis, features and essays. Then the questions got bigger than a match report, so I wrote three books and three papers.</p>
          </div>
          <Next label="The books" />
        </section>

        <section className="st-s st-shelf" data-chapter="writer" aria-label="The books">
          <div className="st-mid">
            <p className="st-kick">On the shelf</p>
            <h2 className="st-h2 st-h2s">The books</h2>
          </div>
          <div className="st-strip st-books" tabIndex={0} aria-label="Books by W. Melo Doumani">
            {books.map((b, i) => (
              <a key={b.href} className="st-book" href={b.href} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="st-cover st-cover--img" src={BOOK_COVERS[i]} alt={`Cover of ${b.title}`} loading="lazy" />
                <span className="st-cap"><b>{b.title}</b>{BOOK_LINES[i]}</span>
              </a>
            ))}
          </div>
          <Next label="The papers" />
        </section>

        <section className="st-s st-shelf" data-chapter="writer" aria-label="The papers">
          <div className="st-mid">
            <p className="st-kick">Research</p>
            <h2 className="st-h2 st-h2s">The papers</h2>
          </div>
          <div className="st-strip st-books" tabIndex={0} aria-label="Papers by W. Melo Doumani">
            {papers.map((p, i) => (
              <a key={p.href} className={`st-paper st-paper--${i + 1}`} href={p.href} target="_blank" rel="noopener noreferrer">
                <span className="st-cover" aria-hidden="true">
                  <span className="st-jr">Zenodo · Paper {i + 1}</span>
                  <span className="st-art" />
                  <span className="st-ct">{(p.pageTitle ?? p.title).split(":")[0]}</span>
                  <span className="st-cs">{(p.pageTitle ?? p.title).split(":")[1]?.trim()}</span>
                  <span className="st-cb">W. Melo Doumani</span>
                </span>
                <span className="st-cap"><b>{p.pageTitle ?? p.title}</b>{p.meta}</span>
              </a>
            ))}
          </div>
          <Next label="The filmmaker" />
        </section>

        {/* THE FILMMAKER */}
        <section className="st-s st-film" data-chapter="filmmaker" aria-label="The filmmaker">
          <div className="st-mid">
            <p className="st-kick">Chapter three · since 1 May 2026</p>
            <h2 className="st-h2">The filmmaker</h2>
            <p className="st-body">Twenty years writing about football, then I built the thing I wanted to watch. We don&apos;t film the pitch. We film the people watching it.</p>
          </div>
          <div className="st-strip" tabIndex={0} aria-label="Stills from The Reflective Football">
            {filmStills.map((f) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={f.src} src={f.src} alt={f.alt} loading="lazy" />
            ))}
          </div>
          <div className="st-stats">
            <p><b>800,500</b> views</p>
            <p><b>1M</b> impressions</p>
            <p><b>1,700</b> hours watched</p>
            <p><b>AED 0</b> spent on ads</p>
          </div>
          <Next label="The slate" />
        </section>

        <section className="st-s st-film" data-chapter="filmmaker" aria-label="Reflective Pictures">
          <div className="st-mid">
            <p className="st-kick">Reflective Pictures</p>
            <h2 className="st-h2 st-h2s">The slate</h2>
            <p className="st-body">The stories I want to tell beyond football: features and series in development, written in Dubai.</p>
          </div>
          <div className="st-strip st-posters" tabIndex={0} aria-label="Film posters">
            {posters.map(([k, n, l]) => (
              <figure key={k}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${MAP}/img/p-${k}.jpg`} alt={`Poster for ${n}`} loading="lazy" />
                <figcaption><b>{n}</b>{l}</figcaption>
              </figure>
            ))}
          </div>
          <a className="st-btn st-btn--line" href="https://pictures.thereflectivefootball.com" target="_blank" rel="noopener noreferrer">See the slate</a>
          <Next label="The builder" />
        </section>

        {/* THE BUILDER */}
        <section className="st-s st-text" data-chapter="builder" aria-label="The builder">
          <div className="st-mid">
            <p className="st-kick">Chapter four · 2026</p>
            <h2 className="st-h2">The builder</h2>
            <p className="st-body">Then I stopped waiting for someone else to build the tools. Every app here went online in 2026, in the order you&apos;ll see them. Tap any of them and try it.</p>
          </div>
          <Next label={builtApps[0].name} />
        </section>

        {builtApps.map((a, i) => (
          <section
            key={a.id}
            className="st-s st-app"
            data-chapter="builder"
            aria-label={a.name}
            style={{ "--glow": a.glow, "--ac": a.accent } as CSSProperties}
          >
            <div className="st-vid">
              {a.video ? (
                <video muted loop playsInline preload="none" poster={`${MAP}/v/${a.video}.jpg`} data-src={`${MAP}/v/${a.video}.mp4`} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`${MAP}/img/${a.still}`} alt="" loading="lazy" />
              )}
            </div>
            <div className="st-card">
              <p className="st-when">{a.when}</p>
              <h2 className="st-h2 st-h2s">{a.name}</h2>
              <p className="st-what">{a.what}</p>
              <p className="st-body">{a.line}</p>
              {a.href ? (
                <a className="st-btn" href={a.href} target="_blank" rel="noopener noreferrer">Open it</a>
              ) : (
                <a className="st-btn st-btn--line" href={`mailto:${identity.email}?subject=${encodeURIComponent(a.name)}`}>{a.note}</a>
              )}
            </div>
            <Next label={builtApps[i + 1]?.name ?? "And more"} />
          </section>
        ))}

        <section className="st-s st-text" data-chapter="builder" aria-label="Also built">
          <div className="st-mid">
            <p className="st-kick">Also built</p>
            <ul className="st-list">
              {alsoBuilt.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          <Next label="How I work" />
        </section>

        {/* HOW I WORK */}
        <section className="st-s st-text" data-chapter="how" aria-label="How I work">
          <div className="st-mid">
            <p className="st-kick">Chapter five</p>
            <h2 className="st-h2">How I work</h2>
            <dl className="st-how">
              {howIWork.map(([t, l]) => (
                <div key={t}><dt>{t}</dt><dd>{l}</dd></div>
              ))}
            </dl>
            <p className="st-small">English, Arabic and French. Spanish and Italian too. <a href={identity.cvFile} target="_blank" rel="noopener noreferrer">Full CV</a></p>
          </div>
          <Next label="Now and next" />
        </section>

        {/* NOW AND NEXT */}
        <section className="st-s st-text st-end" data-chapter="next" aria-label="Now and next">
          <div className="st-mid">
            <p className="st-kick">Chapter six · 2027</p>
            <h2 className="st-h2">Now and next</h2>
            <p className="st-body">In 2027 The Reflective Football grows from a channel into a network: more films with the fans who make them, more studies of what they think, and a few new apps.</p>
            <ul className="st-soon">
              {nextUp.map(([h, l]) => (
                <li key={h}><b>{h}</b> {l}</li>
              ))}
            </ul>
            <div className="st-go">
              <a className="st-btn" href={`mailto:${identity.email}?subject=${encodeURIComponent("Working together")}`}>Work with me</a>
              <a className="st-btn st-btn--line" href={IG} target="_blank" rel="noopener noreferrer">Follow along</a>
            </div>
            <p className="st-small">
              <a href={YT} target="_blank" rel="noopener noreferrer">YouTube</a> ·{" "}
              <a href={IG} target="_blank" rel="noopener noreferrer">Instagram</a> ·{" "}
              <a href="https://linkedin.com/in/wmelodoumani" target="_blank" rel="noopener noreferrer">LinkedIn</a> ·{" "}
              <a href="https://github.com/Metron84" target="_blank" rel="noopener noreferrer">GitHub</a>
            </p>
            {hasMusic ? (
            <details className="st-credits">
              <summary>Music on this page</summary>
              <ol>
                {soundtrack.map((t) => (
                  <li key={t.file}>{t.title}, {t.by}</li>
                ))}
              </ol>
              <p>All music belongs to its composers, performers and labels.</p>
            </details>
            ) : null}
          </div>
        </section>
      </main>
    </div>
  );
}
