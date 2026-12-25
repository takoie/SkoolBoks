import { motion } from "framer-motion";

const COLORS = ["#fde047", "#f97316", "#dc2626", "#7c2d12"];

function Explosion() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      {COLORS.map((color, i) => (
        <motion.div
          key={color}
          className="absolute rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: "10%", height: "10%", opacity: 0.9 }}
          animate={{
            width: `${95 + i * 20}%`,
            height: `${95 + i * 20}%`,
            opacity: 0,
          }}
          transition={{ duration: 0.8 + i * 0.15, ease: "easeOut" }}
        />
      ))}
      {/* Stays after the blast, so the space is not left empty. */}
      <svg viewBox="0 0 200 200" className="h-full w-full animate-pop-in" aria-hidden="true">
        <polygon
          points="100,4 118,54 160,18 148,70 196,72 156,104 192,142 140,136 146,190 104,152 68,196 64,140 8,152 48,110 6,70 60,68 44,16 86,52"
          fill="#f97316"
        />
        <circle cx="102" cy="102" r="34" fill="#fde047" />
      </svg>
    </div>
  );
}

export default Explosion;
