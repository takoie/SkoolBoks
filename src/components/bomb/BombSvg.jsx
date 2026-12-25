import { motion } from "framer-motion";

function lerpColor(t) {
  // slate (75,85,120) -> red (220,38,38)
  const r = Math.round(75 + (220 - 75) * t);
  const g = Math.round(85 + (38 - 85) * t);
  const b = Math.round(120 + (38 - 120) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function BombSvg({ progress }) {
  // `progress` changes every frame. A new shake value restarts the animation,
  // so step it: otherwise the bomb never gets to swing.
  const level = Math.floor(progress * 8) / 8;
  const shake = progress === 0 ? 0 : 2 + level * 14;
  const duration = Math.max(0.5 - level * 0.4, 0.08);
  const color = lerpColor(progress);

  return (
    <motion.svg
      viewBox="0 0 200 200"
      className="h-full w-full"
      animate={{ rotate: [-shake, shake, -shake] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
    >
      <rect x="95" y="22" width="10" height="35" rx="4" fill="#b45309" />
      <rect x="84" y="42" width="32" height="20" rx="5" fill={color} />
      <circle cx="100" cy="122" r="72" fill={color} />
      <ellipse cx="74" cy="92" rx="16" ry="10" fill="#fff" opacity="0.25" transform="rotate(-35 74 92)" />
      <motion.circle
        cx="100"
        cy="18"
        r="11"
        fill="#f59e0b"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ duration: Math.max(0.3 - level * 0.2, 0.06), repeat: Infinity }}
      />
    </motion.svg>
  );
}

export default BombSvg;
