import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export function Confetti() {
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; color: string; duration: number; delay: number; size: number; rotation: number }>
  >([]);

  useEffect(() => {
    const colors = ["#F472B6", "#FCD34D", "#FFFFFF", "#FB7185", "#FDE047"];
    const newParticles = Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: colors[Math.floor(Math.random() * colors.length)],
      duration: Math.random() * 2.5 + 2,
      delay: Math.random() * 0.5,
      size: Math.random() * 8 + 6,
      rotation: Math.random() * 360,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute top-[-5%]"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "2px",
          }}
          initial={{ y: "-10vh", rotate: 0, opacity: 1 }}
          animate={{
            y: "110vh",
            rotate: p.rotation + 360 * (Math.random() * 2 + 1),
            opacity: [1, 1, 0.8, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}
