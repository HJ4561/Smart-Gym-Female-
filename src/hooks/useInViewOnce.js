// Import the React hooks used for refs, state and effects.
import { useEffect, useRef, useState } from "react";

// Report, exactly once, that an element has scrolled far enough into the viewport.
export function useInViewOnce(threshold = 0.35) {
  // Reference to the element that is observed.
  const ref = useRef(null);
  // Whether the element has already been seen on screen.
  const [inView, setInView] = useState(false);

  // Start watching the element after it is mounted.
  useEffect(() => {
    // Read the mounted element.
    const element = ref.current;
    // Do nothing when the element is not available.
    if (!element) return undefined;

    // Watch how much of the element is visible.
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Mark the element as seen and stop observing, so the result never flips back.
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    // Start observing the element.
    observer.observe(element);

    // Stop observing when the component unmounts.
    return () => observer.disconnect();
  }, [threshold]);

  // Expose the ref to attach and the visibility result.
  return { ref, inView };
}
