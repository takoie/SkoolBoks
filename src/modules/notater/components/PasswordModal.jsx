import { useState } from "react";
import { Lock, KeyRound } from "lucide-react";
import Modal from "../../../components/ui/Modal";

export default function PasswordModal({ mode = "unlock", onConfirm, onClose }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const isSetting = mode === "set";

  function handleSubmit(e) {
    e.preventDefault();
    if (!password) setError("Skriv inn et passord.");
    else if (isSetting && password !== confirmPassword) setError("Passordene er ikke like.");
    else if (onConfirm(password) === false) setError("Feil passord. Prøv igjen.");
  }

  return (
    <Modal
      title={isSetting ? "Beskytt med passord" : "Lås opp notat"}
      icon={isSetting ? KeyRound : Lock}
      onClose={onClose}
      size="sm"
      actions={
        <>
          <button type="button" onClick={onClose} className="btn">
            Avbryt
          </button>
          <button type="submit" form="note-password-form" className="btn btn-primary">
            {isSetting ? "Lagre passord" : "Lås opp"}
          </button>
        </>
      }
    >
      <form id="note-password-form" onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block font-semibold">Passord</span>
          <input
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            autoFocus
            className="input w-full"
          />
        </label>
        {isSetting && (
          <label className="block">
            <span className="mb-1 block font-semibold">Gjenta passordet</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setError("");
              }}
              className="input w-full"
            />
          </label>
        )}
        {error && (
          <p role="alert" className="font-semibold text-error">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
