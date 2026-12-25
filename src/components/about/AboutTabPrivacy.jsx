import { ExternalLink } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";

const GUIDELINES = [
  {
    label: "Datatilsynet om skole og barnehage",
    url: "https://www.datatilsynet.no/personvern-i-ulike-sektorer/skole-barnehage/",
  },
  {
    label: "Utdanningsdirektoratet om personvern",
    url: "https://www.udir.no/regelverk-og-tilsyn/skole-og-opplaring/personvern/",
  },
];

async function openLink(url) {
  try {
    await openUrl(url);
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export default function AboutTabPrivacy() {
  return (
    <div className="space-y-6 text-base">
      <section className="space-y-3">
        <h3 className="font-heading text-xl font-bold">Alt lagres på din egen maskin</h3>
        <p>
          Navnelister, opplegg og innstillinger lagres bare på denne datamaskinen. SkoolBoks sender
          dem ikke til noen server og har ingen sporing eller statistikk.
        </p>
        <p>
          Programmet bruker nettet bare til å se etter nye versjoner. Ingen elevopplysninger følger
          med.
        </p>
        <p>
          Filene er kodet, så de ikke kan leses direkte som tekst. Det er ikke sterk kryptering, og
          det beskytter ikke mot noen som har tilgang til maskinen. Bruk en maskin med passord, og
          lås skjermen når du går fra den.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="font-heading text-xl font-bold">Retningslinjer for skolen</h3>
        <p>Skolen har ansvar for elevopplysningene du legger inn. Følg rutinene hos dere.</p>
        <div className="flex flex-wrap gap-2">
          {GUIDELINES.map((link) => (
            <button
              key={link.url}
              type="button"
              onClick={() => openLink(link.url)}
              className="btn"
            >
              {link.label}
              <ExternalLink className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
