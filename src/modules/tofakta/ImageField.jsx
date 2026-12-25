import { useRef, useState } from "react";
import { ImagePlus, ClipboardPaste, X } from "lucide-react";
import {
  saveStatementImage,
  deleteStatementImage,
  readClipboardImageBytes,
  imageSrc,
  extensionForMime,
} from "../../lib/tofakta";

async function fileToBytes(file) {
  return new Uint8Array(await file.arrayBuffer());
}

/**
 * Pick, paste, show and remove one stored image. Children sit above the image
 * and are part of the area where Ctrl+V pastes an image.
 * `isImageShared(path)` can stop the file from being deleted while in use elsewhere.
 */
export default function ImageField({
  imagePath,
  onImageChange,
  isImageShared,
  className = "",
  children,
}) {
  const fileInputRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function removeFile(path) {
    if (path && !isImageShared?.(path)) deleteStatementImage(path);
  }

  async function replaceImage(getImage, errorMessage) {
    setError("");
    setSaving(true);
    try {
      const { bytes, extension } = await getImage();
      const path = await saveStatementImage(bytes, extension);
      removeFile(imagePath);
      onImageChange(path);
    } catch (err) {
      console.error("Could not store image:", err);
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    replaceImage(
      async () => ({ bytes: await fileToBytes(file), extension: extensionForMime(file.type) }),
      "Kunne ikke lagre bildet."
    );
  }

  // Ctrl+V works when the webview's own clipboard event carries the image. The
  // button is the reliable way, as it goes through Tauri's clipboard plugin.
  function handlePaste(e) {
    const item = Array.from(e.clipboardData?.items ?? []).find((it) =>
      it.type.startsWith("image/")
    );
    const blob = item?.getAsFile();
    if (!blob) return;
    e.preventDefault();
    replaceImage(
      async () => ({ bytes: await fileToBytes(blob), extension: extensionForMime(blob.type) }),
      "Kunne ikke lagre bildet."
    );
  }

  return (
    <div onPaste={handlePaste} className={`flex flex-col gap-3 ${className}`}>
      {children}

      {imagePath ? (
        <div className="relative w-fit">
          <img
            src={imageSrc(imagePath)}
            alt=""
            className="max-h-48 max-w-full rounded-field object-contain"
          />
          <button
            type="button"
            onClick={() => {
              removeFile(imagePath);
              onImageChange(null);
            }}
            aria-label="Fjern bilde"
            title="Fjern bilde"
            className="btn absolute top-2 right-2 btn-circle"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={saving}
            className="btn"
          >
            <ImagePlus className="size-5" aria-hidden="true" />
            Velg bilde
          </button>
          <button
            type="button"
            onClick={() =>
              replaceImage(
                readClipboardImageBytes,
                "Fant ikke noe bilde på utklippstavlen. Kopier et bilde først."
              )
            }
            disabled={saving}
            className="btn"
          >
            <ClipboardPaste className="size-5" aria-hidden="true" />
            {saving ? "Henter" : "Lim inn bilde"}
          </button>
        </div>
      )}
      {error && <p className="text-error">{error}</p>}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
