import { useEffect, useState, type CSSProperties } from "react";
import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

const LEAVES = Array.from({ length: 14 }, (_, index) => ({
  left: (index * 37 + 7) % 100,
  size: 12 + ((index * 7) % 15),
  duration: 18 + ((index * 5) % 17),
  delay: -((index * 7) % 28),
  drift: -70 + ((index * 31) % 141),
  opacity: 0.12 + ((index * 3) % 6) * 0.035,
  sway: 3.5 + (index % 5) * 0.8,
}));

/** Decorative, fixed leaves. All motion is transform/opacity and stops in a hidden tab. */
export function AmbientBackground() {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const update = () => setPaused(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  return (
    <div
      className={cn("ambient-background", paused && "ambient-paused")}
      aria-hidden="true"
    >
      <div className="ambient-glow" />
      {LEAVES.map((leaf, index) => (
        <span
          key={index}
          className={cn("ambient-leaf", index >= 5 && "ambient-leaf-wide")}
          style={
            {
              "--leaf-left": `${leaf.left}%`,
              "--leaf-size": `${leaf.size}px`,
              "--leaf-duration": `${leaf.duration}s`,
              "--leaf-delay": `${leaf.delay}s`,
              "--leaf-drift": `${leaf.drift}px`,
              "--leaf-opacity": leaf.opacity,
              "--leaf-sway": `${leaf.sway}s`,
            } as CSSProperties
          }
        >
          <span className="ambient-leaf-sway">
            <Leaf />
          </span>
        </span>
      ))}
    </div>
  );
}
