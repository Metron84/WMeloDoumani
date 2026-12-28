import { howIWork, identity, languages, trackRecord } from "@/data/cv";

export function HowIWork() {
  return (
    <>
      <ul className="how">
        {howIWork.map((item) => (
          <li key={item.title} className="how__item">
            <h3 className="how__title">{item.title}</h3>
            <p className="how__line">{item.line}</p>
          </li>
        ))}
      </ul>
      <p className="how__note">
        <strong>Track record:</strong> {trackRecord}{" "}
        <a href={identity.cvFile} target="_blank" rel="noopener noreferrer">
          Full CV (PDF)
        </a>
      </p>
      <p className="how__note">
        <strong>Languages:</strong>{" "}
        {languages.map((l) => `${l.name} ${l.level.toLowerCase()}`).join(" · ")}
      </p>
    </>
  );
}
