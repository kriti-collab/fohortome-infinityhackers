import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Splits text into word spans that fade/rise in one after another once the
 * block is scrolled into view. Without scripts (or with reduced motion) the
 * plain text renders immediately — the spans are added only after mount.
 */
export function RevealWords({
  text,
  className,
  as: Tag = "span",
  shimmerWords = [],
  sentenceMode = false,
}: {
  text: string;
  className?: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  /** Words (matched exactly, case-sensitive) that get the gradient shimmer. */
  shimmerWords?: string[];
  /** Animate one sentence at a time instead of one word at a time. */
  sentenceMode?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || shown) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            observer.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);

  const pieces = sentenceMode
    ? text.split(/(?<=\.)\s+/).filter(Boolean)
    : text.split(/\s+/).filter(Boolean);
  const shimmerSet = new Set(shimmerWords);

  return (
    <Tag
      ref={ref as never}
      className={cn("reveal-words", shown && "reveal-shown", className)}
    >
      {pieces.map((piece, index) => {
        const bare = piece.replace(/[.,!?—]/g, "");
        const shimmer = shimmerSet.has(piece) || shimmerSet.has(bare);
        const content = shimmer ? <span className="shimmer-word">{piece}</span> : piece;
        return (
          <span
            key={`${piece}-${index}`}
            className={sentenceMode ? "quote-sentence" : "word"}
            style={{ "--word-index": index } as CSSProperties}
          >
            {content}
            {index < pieces.length - 1 ? " " : ""}
          </span>
        );
      })}
    </Tag>
  );
}
