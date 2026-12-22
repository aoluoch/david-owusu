import { useEffect, useRef, useState } from "react";

// A pixel margin, not a ratio: a very tall element may never show 15% of itself.
const DEFAULT_OPTIONS: IntersectionObserverInit = {
  rootMargin: "0px 0px -8% 0px",
};

/**
 * Toggle a boolean when the observed element enters the viewport.
 * Handy for fade-in / slide-up animations on scroll.
 */
export function useReveal<T extends HTMLElement>(
  options: IntersectionObserverInit = DEFAULT_OPTIONS,
): { ref: React.RefObject<T | null>; visible: boolean } {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.unobserve(entry.target);
      }
    }, options);

    observer.observe(node);
    return () => observer.disconnect();
  }, [options]);

  return { ref, visible };
}
