import { useState, useRef, useMemo } from "react";
import { Copy, Check, Share2, Download, FileUp } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { exportDilemmaSessionToString, parseDilemmaShareString } from "../../lib/dilemmaShare";
import { useAppStore } from "../../store/useAppStore";

const FORMATS = [
  { id: "token", label: "Delingskode" },
  { id: "json", label: "JSON" },
  { id: "text", label: "Ren tekst" },
];

export function DilemmaExportModal({ session, onClose }) {
  const [format, setFormat] = useState("token"); // 'token' | 'json' | 'text'
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);

  const exportString = useMemo(
    () => exportDilemmaSessionToString(session, format),
    [session, format]
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(exportString);
    } catch {
      textareaRef.current?.select();
      document.execCommand("copy");
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  function handleDownloadJson() {
    const jsonStr = exportDilemmaSessionToString(session, "json");
    const url = URL.createObjectURL(new Blob([jsonStr], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `dilemma_${(session.title || "okt").toLowerCase().replace(/[^a-z0-9]/gi, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal
      title={`Del ${session.title}`}
      icon={Share2}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={handleDownloadJson} className="btn">
            <Download className="size-5" aria-hidden="true" />
            Last ned fil
          </button>
          <button type="button" onClick={handleCopy} className="btn btn-primary">
            {copied ? (
              <Check className="size-5" aria-hidden="true" />
            ) : (
              <Copy className="size-5" aria-hidden="true" />
            )}
            {copied ? "Kopiert" : "Kopier"}
          </button>
        </>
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
        ref={textareaRef}
        readOnly
        value={exportString}
        rows={8}
        aria-label="Innhold å dele"
        className="textarea w-full font-mono text-sm"
      />
      <p className="mt-2 text-ink-muted">Bilder følger ikke med når du deler.</p>
    </Modal>
  );
}

export function DilemmaImportModal({ onClose, onImportSuccess }) {
  const [inputCode, setInputCode] = useState("");
  const importDilemmaSession = useAppStore((s) => s.importDilemmaSession);
  const fileInputRef = useRef(null);

  const parsedSession = useMemo(() => parseDilemmaShareString(inputCode), [inputCode]);

  function handleImport() {
    importDilemmaSession(parsedSession);
    onImportSuccess?.(parsedSession.id);
    onClose();
  }

  async function handleFileUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) setInputCode(await file.text());
  }

  return (
    <Modal
      title="Importer økt"
      icon={Download}
      onClose={onClose}
      actions={
        <>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn mr-auto"
          >
            <FileUp className="size-5" aria-hidden="true" />
            Velg fil
          </button>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="button"
            disabled={!parsedSession}
            onClick={handleImport}
            className="btn btn-primary"
          >
            Importer
          </button>
        </>
      }
    >
      <label className="block">
        <span className="mb-1 block font-semibold">Lim inn en delingskode eller JSON</span>
        <textarea
          autoFocus
          value={inputCode}
          onChange={(e) => setInputCode(e.target.value)}
          placeholder="SKOOLBOKS_DILEMMA:"
          rows={6}
          className="textarea w-full font-mono text-sm"
        />
      </label>
      {inputCode.trim() && !parsedSession && (
        <p className="mt-3 text-error">Koden er ikke gyldig. Sjekk at du har kopiert hele.</p>
      )}
      {parsedSession && (
        <p className="mt-3 flex items-center gap-2 font-semibold text-success">
          <Check className="size-5 shrink-0" aria-hidden="true" />
          {parsedSession.title}, {parsedSession.dilemmas.length}{" "}
          {parsedSession.dilemmas.length === 1 ? "dilemma" : "dilemmaer"}
        </p>
      )}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.txt"
        className="hidden"
        onChange={handleFileUpload}
      />
    </Modal>
  );
}
