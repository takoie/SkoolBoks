import { useState } from "react";
import BombSettings from "./BombSettings";
import BombGame from "./BombGame";

function BombArena() {
  const [showSettings, setShowSettings] = useState(false);

  return showSettings ? (
    <BombSettings onBack={() => setShowSettings(false)} />
  ) : (
    <BombGame onOpenSettings={() => setShowSettings(true)} />
  );
}

export default BombArena;
