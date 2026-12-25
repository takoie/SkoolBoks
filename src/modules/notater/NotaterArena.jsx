import { useState } from "react";
import MineNotaterView from "./MineNotaterView";
import KlassetavleView from "./KlassetavleView";

const TABS = [
  { id: "mine", label: "Mine notater" },
  { id: "tavle", label: "Klassetavle" },
];

export default function NotaterArena() {
  const [activeTab, setActiveTab] = useState("mine"); // "mine" | "tavle"

  const tabs = (
    <div role="tablist" className="tabs-box tabs bg-base-300 stage:hidden">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`tab h-11 text-base font-semibold ${activeTab === tab.id ? "tab-active" : ""}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  return activeTab === "mine" ? <MineNotaterView tabs={tabs} /> : <KlassetavleView tabs={tabs} />;
}
