import { useState } from "react";
import { Info } from "lucide-react";
import Modal from "./ui/Modal";
import AboutTabInfo from "./about/AboutTabInfo";
import AboutTabSettings from "./about/AboutTabSettings";
import AboutTabPrivacy from "./about/AboutTabPrivacy";
import AboutTabLicenses from "./about/AboutTabLicenses";

const LICENSES = [
  {
    category: "Kjerne og rammeverk",
    items: [
      {
        name: "React og React DOM",
        version: "^19.1.0",
        license: "MIT",
        description: "Deklarativt UI-bibliotek for effektiv komponentbasert bygging.",
      },
      {
        name: "Tauri Framework og tillegg",
        version: "^2.0.0",
        license: "MIT / Apache-2.0",
        description: "Sikkert og raskt skrivebordsrammeverk med utvidelser for filsystem, utklippstavle og oppdateringer.",
      },
      {
        name: "Vite",
        version: "^7.0.4",
        license: "MIT",
        description: "Rask og moderne frontend-bygger for web og apper.",
      },
      {
        name: "Zustand",
        version: "^5.0.14",
        license: "MIT",
        description: "Enkel og rask tilstandshåndtering for React.",
      },
    ],
  },
  {
    category: "Brukergrensesnitt og animasjon",
    items: [
      {
        name: "Lucide React",
        version: "^1.27.0",
        license: "ISC",
        description: "Moderne og rene vektorikoner for grensesnittet.",
      },
      {
        name: "Font Awesome Free",
        version: "^7.3.1",
        license: "CC BY 4.0 / SIL OFL 1.1 / MIT",
        description: "Ikonsett og grafikk til spill og aktiviteter.",
      },
      {
        name: "Framer Motion",
        version: "^12.43.0",
        license: "MIT",
        description: "Sømløs animasjonsmotor for flytende interaksjoner.",
      },
      {
        name: "dnd-kit",
        version: "^6.3.1 / ^10.0.0",
        license: "MIT",
        description: "Dra-og-slipp-verktøy for navnelister og omorganisering.",
      },
      {
        name: "Canvas Confetti",
        version: "^1.9.4",
        license: "MIT",
        description: "Konfettianimasjoner for feiring og premier.",
      },
      {
        name: "Tailwind CSS",
        version: "^4.3.3",
        license: "MIT",
        description: "Utility-first CSS-rammeverk for styling.",
      },
      {
        name: "daisyUI",
        version: "^5",
        license: "MIT",
        description: "Komponentbibliotek for knapper, kort, dialoger og fargetemaer.",
      },
    ],
  },
  {
    category: "Fonter og typografi",
    items: [
      {
        name: "Figtree Font",
        version: "^5.3.0 (via Fontsource)",
        license: "SIL Open Font License 1.1",
        description: "Ren og lesevennlig sans-serif-skrifttype for brødtekst.",
      },
      {
        name: "Bricolage Grotesque Font",
        version: "^5.3.0 (via Fontsource)",
        license: "SIL Open Font License 1.1",
        description: "Skrifttype med personlighet og god lesbarhet for overskrifter.",
      },
    ],
  },
];

const TABS = [
  { id: "about", label: "Om programmet" },
  { id: "settings", label: "Innstillinger" },
  { id: "privacy", label: "Personvern" },
  { id: "licenses", label: "Lisenser" },
];

export default function AboutModal({ onClose }) {
  const [activeTab, setActiveTab] = useState("about");

  return (
    <Modal
      title="Om SkoolBoks"
      icon={Info}
      onClose={onClose}
      size="lg"
      className="h-[42rem]"
    >
      <div role="tablist" className="tabs-box tabs mb-5 bg-base-300">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`tab h-11 flex-1 text-base font-semibold ${
              activeTab === tab.id ? "tab-active" : ""
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {activeTab === "about" && <AboutTabInfo />}
      {activeTab === "settings" && <AboutTabSettings onClose={onClose} />}
      {activeTab === "privacy" && <AboutTabPrivacy />}
      {activeTab === "licenses" && <AboutTabLicenses groups={LICENSES} />}
    </Modal>
  );
}
