import { useState, useRef, useMemo } from "react";
import { Copy, Check, Share2, Download, FileText, Code2, Key } from "lucide-react";
import Modal from "../../components/ui/Modal";
import { exportWheelToString, parseWheelString } from "../../lib/wheelSpin";

const FORMATS = [
  {
    id: "token",
    label: "Delingskode",
    icon: Key,
    hint: "Delingskoden inneholder hjulnavnet og alle sektorene på én linje.",
  },
  {
    id: "text",
    label: "Tekstliste",
    icon: FileText,
    hint: "Sektorene som ren tekst, én linje per sektor.",
  },
  { id: "json", label: "JSON", icon: Code2, hint: "Alle data om hjulet, for avansert deling." },
];

export function WheelExportModal({ wheel, onClose }) {
  const [format, setFormat] = useState("token"); // 'token' | 'text' | 'json'
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef(null);

  const exportString = useMemo(() => {
    return exportWheelToString(wheel, format);
  }, [wheel, format]);

  async function handleCopy() {
    if (!exportString) return;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(exportString);
      } else {
        textareaRef.current?.select();
        document.execCommand("copy");
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      textareaRef.current?.select();
      document.execCommand("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (!wheel) return null;

  return (
    <Modal
      title="Eksporter hjul"
      icon={Share2}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Lukk
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className={`btn ${copied ? "btn-success" : "btn-primary"}`}
          >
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
      <p className="mb-4 text-ink-muted">Del «{wheel.name}» med elever eller kolleger.</p>
      <div className="join mb-3 flex">
        {FORMATS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setFormat(id)}
            aria-pressed={format === id}
            className={`btn join-item flex-1 ${format === id ? "btn-primary" : ""}`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <p className="mb-2">{FORMATS.find((f) => f.id === format).hint}</p>
      <textarea
        ref={textareaRef}
        readOnly
        value={exportString}
        onClick={(e) => e.currentTarget.select()}
        aria-label="Tekst å kopiere"
        rows={7}
        className="textarea w-full resize-none font-mono text-sm"
      />
    </Modal>
  );
}

export function WheelImportModal({ onImport, onClose }) {
  const [inputText, setInputText] = useState("");

  const parsedWheel = useMemo(() => {
    return parseWheelString(inputText);
  }, [inputText]);

  function handleConfirm() {
    if (!parsedWheel || parsedWheel.sectors.length === 0) return;
    onImport(parsedWheel);
    onClose();
  }

  return (
    <Modal
      title="Importer hjul"
      icon={Download}
      onClose={onClose}
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!parsedWheel || parsedWheel.sectors.length === 0}
            className="btn btn-primary"
          >
            <Download className="size-5" aria-hidden="true" />
            Importer hjul
          </button>
        </>
      }
    >
      <textarea
        autoFocus
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        placeholder="Lim inn en delingskode, eller skriv én sektor per linje"
        aria-label="Delingskode eller tekstliste"
        rows={6}
        className="textarea w-full text-base"
      />
      {inputText.trim() !== "" &&
        (parsedWheel ? (
          <div className="mt-4 rounded-box bg-base-200 p-4">
            <p className="font-heading text-lg font-bold">{parsedWheel.name}</p>
            <p className="break-words text-ink-muted">
              {parsedWheel.sectors.length} sektorer: {parsedWheel.sectors.slice(0, 5).join(", ")}
              {parsedWheel.sectors.length > 5 ? "…" : ""}
            </p>
          </div>
        ) : (
          <p className="mt-4 text-accent-coral-ink">Fant ikke noe hjul eller noen sektorliste i teksten.</p>
        ))}
    </Modal>
  );
}
