import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type RevealProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  /** Animate direct children one after another instead of the wrapper itself. */
  stagger?: boolean;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "stagger">;

/**
 * Fades and slides content up the first time it scrolls into view. Content is
 * visible by default, so nothing is hidden if scripts fail or motion is reduced.
 */
export function Reveal<T extends ElementType = "div">({
  as,
  className,
  children,
  stagger = false,
  ...rest
}: RevealProps<T>) {
  const Tag = (as ?? "div") as ElementType;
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

  return (
    <Tag
      ref={ref}
      className={cn("reveal", stagger && "reveal-stagger", shown && "reveal-shown", className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}
