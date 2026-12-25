import { useState } from "react";
import { createPortal } from "react-dom";
import { Delete, Lock } from "lucide-react";
import Modal from "./ui/Modal";
import { useAppStore } from "../store/useAppStore";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const keyClass = "btn h-16 text-2xl font-bold";

/** Has no way out except the PIN or the reset, so Modal gets no onClose. */
export default function PinUnlockModal() {
  const [pin, setPin] = useState("");
  const [hasError, setHasError] = useState(false);
  const [showReset, setShowReset] = useState(false);

  const pinLength = useAppStore((s) => s.securitySettings.pinCode.length) || 4;
  const unlockApp = useAppStore((s) => s.unlockApp);
  const disablePinCode = useAppStore((s) => s.disablePinCode);

  // Checks by itself when the code is as long as the saved one, which can be 4 to 6 digits.
  function handleChange(value) {
    const next = value.replace(/\D/g, "").slice(0, pinLength);
    setHasError(false);
    setPin(next);
    if (next.length === pinLength && !unlockApp(next)) {
      setHasError(true);
      setPin("");
    }
  }

  return (
    <>
      {/* Hides names and other content behind the dialog. */}
      {createPortal(<div className="fixed inset-0 z-40 bg-base-200" />, document.body)}
      {showReset ? (
        <Modal
          key="reset"
          title="Glemt PIN-koden?"
          icon={Lock}
          size="sm"
          actions={
            <>
              <button type="button" onClick={() => setShowReset(false)} className="btn">
                Tilbake
              </button>
              <button type="button" onClick={disablePinCode} className="btn btn-error">
                Fjern koden og lås opp
              </button>
            </>
          }
        >
          <p className="text-lg">
            PIN-koden fjernes fra denne maskinen. Du kan lage en ny under innstillinger.
          </p>
        </Modal>
      ) : (
        <Modal key="unlock" title="SkoolBoks er låst" icon={Lock} size="sm">
          <label className="block">
            <span className="mb-1 block font-semibold">PIN-kode</span>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => handleChange(e.target.value)}
              autoFocus
              aria-invalid={hasError}
              className={`input h-14 w-full text-center text-3xl tracking-[0.5em] ${
                hasError ? "input-error" : ""
              }`}
            />
          </label>
          <p role="alert" className="flex h-9 items-center font-semibold text-error">
            {hasError && "Feil kode. Prøv igjen."}
          </p>

          <div className="grid grid-cols-3 gap-2">
            {DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleChange(pin + digit)}
                className={keyClass}
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleChange(pin + "0")}
              className={`${keyClass} col-start-2`}
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPin(pin.slice(0, -1))}
              aria-label="Slett siste siffer"
              className={keyClass}
            >
              <Delete className="size-6" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowReset(true)}
            className="btn mt-4 w-full btn-ghost"
          >
            Glemt PIN-koden?
          </button>
        </Modal>
      )}
    </>
  );
}
