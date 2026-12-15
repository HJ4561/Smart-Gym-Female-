// Import the React hooks used for refs, effects and browser subscriptions.
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

// Media query that matches wide screens, which receive the landscape video.
const LANDSCAPE_QUERY = "(orientation: landscape)";
// Share of the video that must be visible before it is allowed to play.
const VISIBILITY_THRESHOLD = 0.1;

// Report whether a CSS media query currently matches and re-render when the answer changes.
function useMediaQuery(query) {
  // Subscribe to changes of the media query; React cleans the listener up automatically.
  const subscribe = useCallback(
    (onChange) => {
      // Create the media query list that the browser keeps up to date.
      const mediaQueryList = window.matchMedia(query);
      // Ask React to re-read the value every time the query result flips.
      mediaQueryList.addEventListener("change", onChange);
      // Remove the listener when the component unmounts or the query changes.
      return () => mediaQueryList.removeEventListener("change", onChange);
    },
    [query],
  );
  // Read the current result straight from the browser, with a neutral value when none is available.
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// Ignore the promise rejection that browsers raise when autoplay is blocked.
const ignoreBlockedPlayback = () => {};

// Choose the video that fits the screen and keep it playing whenever the hero is visible.
export function useHeroVideo(media) {
  // Reference to the video element that React renders.
  const videoRef = useRef(null);
  // Choose the video that matches the shape of the screen.
  const isLandscape = useMediaQuery(LANDSCAPE_QUERY);
  // Resolve the file of the current orientation.
  const src = isLandscape ? media.landscape : media.portrait;

  // Play while the hero is on screen and pause while it is hidden to save battery and data.
  useEffect(() => {
    // Read the mounted video element.
    const video = videoRef.current;
    // Do nothing when the element is not available.
    if (!video) return undefined;

    // Browsers only autoplay videos that are muted, so enforce it on the element itself.
    video.muted = true;

    // Watch how much of the video is visible.
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Start or resume playback when the hero is visible.
        if (entry.isIntersecting) {
          // Older browsers return nothing from play(), so the result is checked first.
          const attempt = video.play();
          // Ignore the rejection raised when the browser blocks playback.
          if (attempt) attempt.catch(ignoreBlockedPlayback);
          // Pause the video while it cannot be seen.
        } else {
          video.pause();
        }
      },
      { threshold: VISIBILITY_THRESHOLD },
    );
    // Start observing the video element.
    observer.observe(video);

    // Stop observing when the component unmounts.
    return () => observer.disconnect();
  }, []);

  // Expose the ref and the chosen file.
  return { videoRef, src };
}
