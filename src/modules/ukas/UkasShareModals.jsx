import { useState, useMemo } from "react";
import { Copy, Check, Share2, Download } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { exportUkasPlanToString, parseUkasPlanString } from "../../lib/ukasUtils";

const FORMATS = [
  { id: "token", label: "Delingskode" },
  { id: "text", label: "Ren tekst" },
  { id: "json", label: "JSON" },
];

export function UkasExportModal({ plan, onClose }) {
  const [format, setFormat] = useState("token");
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const exportedContent = useMemo(() => exportUkasPlanToString(plan, format), [plan, format]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exportedContent);
      setCopyFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyFailed(true);
    }
  }

  return (
    <Modal
      title={`Eksporter ${plan.title}`}
      icon={Share2}
      onClose={onClose}
      actions={
        <button type="button" onClick={handleCopy} className="btn btn-primary">
          {copied ? (
            <Check className="size-5" aria-hidden="true" />
          ) : (
            <Copy className="size-5" aria-hidden="true" />
          )}
          {copied ? "Kopiert" : "Kopier"}
        </button>
      }
    >
      <div role="tablist" className="tabs-box mb-4 tabs w-fit bg-base-300">
        {FORMATS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={format === f.id}
            onClick={() => setFormat(f.id)}
            className={`tab h-11 text-base font-semibold ${format === f.id ? "tab-active" : ""}`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <textarea
        readOnly
        value={exportedContent}
        rows={8}
        aria-label="Innhold å dele"
        onFocus={(e) => e.target.select()}
        className="textarea w-full font-mono text-sm"
      />
      {copyFailed && (
        <p className="mt-2 text-error">
          Kunne ikke kopiere automatisk. Marker teksten og trykk Ctrl+C.
        </p>
      )}
    </Modal>
  );
}

export function UkasImportModal({ onImport, onClose }) {
  const [inputText, setInputText] = useState("");
  const parsedPlan = useMemo(() => parseUkasPlanString(inputText), [inputText]);

  return (
    <Modal
      title="Importer opplegg"
      icon={Download}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="button"
            disabled={!parsedPlan}
            onClick={() => {
              onImport(parsedPlan);
              onClose();
            }}
            className="btn btn-primary"
          >
            Importer
          </button>
        </>
      }
    >
      <label className="block">
        <span className="mb-1 block font-semibold">
          Lim inn en delingskode, JSON eller én gruppe per linje
        </span>
        <textarea
          autoFocus
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Gruppe 1: Ada, Aksel"
          rows={7}
          className="textarea w-full font-mono text-sm"
        />
      </label>
      {parsedPlan && (
        <p className="mt-3 flex items-center gap-2 font-semibold text-success">
          <Check className="size-5 shrink-0" aria-hidden="true" />
          {parsedPlan.title}, {parsedPlan.groups?.length || 0}{" "}
          {parsedPlan.groups?.length === 1 ? "gruppe" : "grupper"}
        </p>
      )}
    </Modal>
  );
}
