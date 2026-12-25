import { useState } from "react";
import { useAppStore } from "../../store/useAppStore";

export default function AboutTabSettings({ onClose }) {
  const isPinEnabled = useAppStore((s) => s.securitySettings?.pinEnabled);
  const enablePinCode = useAppStore((s) => s.enablePinCode);
  const disablePinCode = useAppStore((s) => s.disablePinCode);
  const lockApp = useAppStore((s) => s.lockApp);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  function handleEnable(e) {
    e.preventDefault();
    if (pin.length < 4) {
      setError("PIN-koden må ha minst 4 siffer.");
      return;
    }
    enablePinCode(pin);
    setPin("");
  }

  return (
    <div className="space-y-6 text-base">
      <section className="space-y-3">
        <h3 className="font-heading text-xl font-bold">PIN-kode ved oppstart</h3>
        <p>
          Programmet spør etter koden når det åpnes. Det er nyttig på en maskin flere bruker, men
          koden kan nullstilles fra låseskjermen og er ikke en sikker lås.
        </p>
        {isPinEnabled ? (
          <>
            <p role="status" className="font-semibold text-success">
              PIN-koden er på.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  lockApp();
                }}
                className="btn btn-primary"
              >
                Lås nå
              </button>
              <button type="button" onClick={disablePinCode} className="btn">
                Slå av PIN-koden
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleEnable}>
            <label htmlFor="new-pin" className="mb-1 block font-semibold">
              Ny kode, 4 til 6 siffer
            </label>
            <div className="flex gap-2">
              <input
                id="new-pin"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={6}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                className="input w-36 text-lg"
              />
              <button type="submit" className="btn btn-primary">
                Slå på
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 font-semibold text-error">
                {error}
              </p>
            )}
          </form>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-heading text-xl font-bold">Lagring</h3>
        <p>
          Alt lagres bare på denne maskinen. Filene er kodet, så de ikke kan leses direkte som
          tekst, men det er ikke sterk kryptering som beskytter mot noen med tilgang til maskinen.
        </p>
      </section>
    </div>
  );
}
