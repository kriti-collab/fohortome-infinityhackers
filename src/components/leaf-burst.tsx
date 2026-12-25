import type { CSSProperties } from "react";
import { Leaf } from "lucide-react";

const PARTICLES = [
  { x: -30, y: -34, rotate: -55 },
  { x: 2, y: -43, rotate: 20 },
  { x: 34, y: -28, rotate: 65 },
  { x: -38, y: 2, rotate: -90 },
  { x: 38, y: 5, rotate: 95 },
  { x: 10, y: 28, rotate: 35 },
];

/** A one-shot burst; the parent keys it by the new points total to replay it. */
export function LeafBurst() {
  return (
    <span className="leaf-burst" aria-hidden="true">
      {PARTICLES.map((particle, index) => (
        <Leaf
          key={index}
          className="leaf-burst-particle"
          style={
            {
              "--burst-x": `${particle.x}px`,
              "--burst-y": `${particle.y}px`,
              "--burst-rotate": `${particle.rotate}deg`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}
