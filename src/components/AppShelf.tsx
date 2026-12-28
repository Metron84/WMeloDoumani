import { alsoBuilt, featuredApps } from "@/data/cv";

export function AppShelf() {
  return (
    <>
      <ul className="apps">
        {featuredApps.map((app) => (
          <li key={app.name}>
            <a
              className="app"
              href={app.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className={`app__panel app__panel--${app.tone}`} aria-hidden="true">
                <span className="app__mark">{app.name}</span>
              </span>
              <span className="app__head">
                <span className="app__name">{app.name}</span>
                <span className="app__status">{app.status}</span>
              </span>
              <span className="app__line">{app.line}</span>
              <span className="app__domain">{app.domain}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="apps__also">
        <strong>Also built:</strong> {alsoBuilt.join(", ")}.
      </p>
    </>
  );
}
