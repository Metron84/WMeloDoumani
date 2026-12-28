import Image from "next/image";
import { SiteHeader } from "@/components/SiteHeader";
import { Showreel } from "@/components/Showreel";
import { ChannelPanels } from "@/components/ChannelPanels";
import { AppShelf } from "@/components/AppShelf";
import { HowIWork } from "@/components/HowIWork";
import { identity, links, reel } from "@/data/cv";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <SiteHeader />

      <main id="main">
        {/* HERO */}
        <section className="hero" id="top">
          <div className="wrap hero__grid">
            <div>
              <p className="eyebrow">
                Founder, The Reflective Football · {identity.location}
              </p>
              <h1 className="hero__name">{identity.name}</h1>
              <p className="hero__role">{identity.headline}</p>
              <p className="hero__summary">{identity.summary}</p>
              <div className="hero__actions">
                <a href="#apps" className="btn">
                  See what I&apos;ve built
                </a>
                <a href="#work" className="btn btn--ghost">
                  Watch the films
                </a>
              </div>
            </div>
            <div>
              <div className="hero__portrait">
                <Image
                  src="/melo-portrait.jpg"
                  alt={identity.name}
                  width={1024}
                  height={1008}
                  priority
                  sizes="(max-width: 60rem) 100vw, 40vw"
                />
              </div>
              <p className="hero__caption">Dubai, United Arab Emirates</p>
            </div>
          </div>
        </section>

        {/* FILMS */}
        <section className="section section--alt" id="work">
          <div className="wrap">
            <div className="section__head">
              <p className="eyebrow">Football is nothing without the fans</p>
              <h2 className="section__title">The films</h2>
            </div>

            <Showreel
              src={reel.video || undefined}
              poster={reel.image}
              href={reel.href}
              label={reel.label}
              title={reel.title}
              line={reel.line}
            />

            <ChannelPanels />
          </div>
        </section>

        {/* APPS */}
        <section className="section" id="apps">
          <div className="wrap">
            <div className="section__head">
              <p className="eyebrow">Live, and yours to try</p>
              <h2 className="section__title">The apps</h2>
            </div>
            <AppShelf />
          </div>
        </section>

        {/* HOW I WORK */}
        <section className="section section--alt" id="how">
          <div className="wrap">
            <div className="section__head">
              <p className="eyebrow">One person, four jobs</p>
              <h2 className="section__title">How I work</h2>
            </div>
            <HowIWork />
          </div>
        </section>

        {/* CONTACT */}
        <section className="section contact" id="contact">
          <div className="wrap">
            <h2 className="contact__title">Get in touch</h2>
            <a href={`mailto:${identity.email}`} className="contact__mail">
              {identity.email}
            </a>
            <div className="contact__links">
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot__inner">
          <span>© 2026 {identity.name}</span>
          <span>https://melo.thereflectivefootball.com</span>
        </div>
      </footer>
    </>
  );
}
