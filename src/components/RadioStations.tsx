import { ExternalLink, Radio } from "lucide-react";
import { radioStations } from "../lib/planning";
export default function RadioStations({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="radio-stations">
      <div className="planner-section-heading">
        <div>
          <span className="eyebrow">TUNE INTO SOMETHING QUIETER</span>
          <h2>Live radio, a softer frequency.</h2>
        </div>
        <Radio size={24} strokeWidth={1} />
      </div>
      <p className="section-description">
        Ambient textures, space music, and gentle downtempo. Listen through the
        station’s own player in a new tab.
      </p>
      <div className="radio-station-grid">
        {radioStations.map((s, i) => (
          <article className={`radio-station radio-${s.tone}`} key={s.id}>
            <div className="radio-station-header">
              <span className="eyebrow">{s.provider} / RADIO</span>
              <Radio size={19} strokeWidth={1} />
            </div>
            <div className="radio-frequency-art" aria-hidden="true">
              {Array.from({ length: 21 }, (_, j) => (
                <i
                  key={j}
                  style={{
                    height: `${15 + Math.round(Math.abs(Math.sin(j * 0.7 + i) * 35))}px`,
                  }}
                />
              ))}
            </div>
            <span className="radio-genre">{s.genre}</span>
            <h3>{s.name}</h3>
            <p>{s.description}</p>
            <a
              className="button secondary"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onOpen}
            >
              Listen on {s.provider} <ExternalLink size={14} />
            </a>
          </article>
        ))}
      </div>
      <p className="tracker-footnote">
        Station playback is controlled on the provider’s page. Music is selected
        by the broadcaster; genres and availability can vary.
      </p>
    </section>
  );
}
