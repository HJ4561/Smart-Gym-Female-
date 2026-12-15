// Import the React hooks used to hold the current stop and to watch the page.
import { useEffect, useState } from 'react';
// Import the tuning values and the scripts of the mascot.
import { mascotConfig, mascotMessages } from '../data/mascot';
// Import the helper that recognises form controls.
import { isMascotField } from '../utils/mascotFields';

// CSS selector of the page sections that the mascot visits.
const STOP_SELECTOR = '[data-guide]';
// Time in milliseconds after which a waiting beat checks again whether the visitor still looks at its section.
const RETRY_MS = 1500;

// Normalise a pathname so that a trailing slash or capital letters still match the script table.
function toRouteKey(pathname) {
  // Remove trailing slashes except for the home page and ignore letter case like the router does.
  return (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname).toLowerCase();
}

// Work out how long a message needs to be readable: a base time plus a time per character, kept inside a minimum and a maximum.
function speechDuration(text) {
  const { baseMs, perCharMs, minMs, maxMs } = mascotConfig.speech;
  return Math.min(Math.max(baseMs + text.length * perCharMs, minMs), maxMs);
}

// Tell whether an element is clearly on screen: either most of it is visible, or it is so large that it fills most of the visible band.
function isShown(rect) {
  const { topSafe, bottomSafe, visibleShare } = mascotConfig;
  const bandHeight = window.innerHeight - bottomSafe - topSafe;
  const width = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0);
  const height = Math.min(rect.bottom, window.innerHeight - bottomSafe) - Math.max(rect.top, topSafe);
  if (width <= 0 || height <= 0) return false;
  return (width * height) / (rect.width * rect.height) >= visibleShare || height >= bandHeight * 0.5;
}

// Find the element of a section that the mascot should point at: among the matches that are clearly on screen, the one closest to the middle of the screen.
function resolveTarget(section, selector) {
  if (!selector) return null;
  let best = null;
  let bestDistance = Infinity;
  for (const element of section.querySelectorAll(selector)) {
    const rect = element.getBoundingClientRect();
    // Ignore elements that are not laid out, such as slides that are hidden or collapsed.
    if (rect.width === 0 || rect.height === 0 || !isShown(rect)) continue;
    const distance = Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2);
    if (distance < bestDistance) {
      best = element;
      bestDistance = distance;
    }
  }
  return best;
}

// Tell whether a section is still in front of the visitor, so the next beat is not played for a section that was scrolled away.
function isSectionInView(element) {
  const rect = element.getBoundingClientRect();
  return rect.bottom > mascotConfig.topSafe + 40 && rect.top < window.innerHeight - 40;
}

// Find the section that is being read: the last one whose top edge has passed the reading line.
// At the very top of a page the first section always wins, so the opening greeting is never skipped on pages with a short hero.
// At the very bottom the last section wins, so the footer is reached even when it is shorter than the part of the screen below the reading line.
function findReadingSection() {
  // Place the reading line at a fixed fraction of the screen height.
  const line = window.innerHeight * mascotConfig.readingLine;
  const isAtTop = window.scrollY < mascotConfig.topZone;
  const isAtBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - mascotConfig.bottomZone;
  let current = null;
  // Sections are in document order, so the last one above the line is the one the visitor is reading.
  for (const element of document.querySelectorAll(STOP_SELECTOR)) {
    const rect = element.getBoundingClientRect();
    // Ignore sections that are not laid out.
    if (rect.height === 0) continue;
    if (!current || (!isAtTop && (isAtBottom || rect.top <= line))) current = element;
  }
  return current;
}

// Follow the visitor through the page and report the section that is being read, together with the beat that the mascot plays there.
// A section has several beats: the mascot explains the section, then walks to a button or a field and points at it.
// The result is null until the page has rendered a section; it changes only after a new section has stayed under the reading line for a short moment.
// Coming back to a section that was already explained plays its first beat again, with a short greeting in front.
export function useMascotGuide(pathname) {
  // Hold the section that the mascot currently stands at, the beat that is played and the element that the beat points at.
  const [stop, setStop] = useState(null);

  // Watch the scroll position, the window size and the page content.
  useEffect(() => {
    // Look up the scripts of the current page; an unknown address uses the script of the missing page.
    const routeKey = toRouteKey(pathname);
    const script = mascotMessages.stops[routeKey] ?? mascotMessages.stops.notFound;
    // Sections that were already explained during this visit of the page.
    const visited = new Set();
    // Section that is currently reported, the one waiting to be reported, and the timers and frames in use.
    let committed = null;
    let candidate = null;
    let settleTimer = 0;
    let beatTimer = 0;
    let frame = 0;
    // Moment when the opening section of this page was reported; it keeps the mascot there long enough to finish the greeting.
    let openedAt = 0;

    // Find the first beat, from the given position on, that can be played now: a beat that needs its target is skipped when the target is not on screen.
    const findPlayable = (element, beats, from) => {
      for (let index = from; index < beats.length; index += 1) {
        const beat = beats[index];
        const target = resolveTarget(element, beat.target);
        if (beat.onlyWithTarget && !target) continue;
        return { beat, index, target };
      }
      return null;
    };

    // Play one beat of a section and schedule the next one after the message has been read.
    const play = (element, beats, from, isRevisit) => {
      const found = findPlayable(element, beats, from);
      const key = element.dataset.guide;
      if (!found) {
        // A section without anything to say still receives the mascot; later beats that cannot be played end the sequence quietly.
        if (from === 0) setStop({ key, element, beat: null, beatIndex: 0, target: null, duration: 0, isRevisit });
        return;
      }
      const { beat, index, target } = found;
      const duration = speechDuration(beat.text);
      setStop({ key, element, beat, beatIndex: index, target, duration, isRevisit });
      // Move on when the message has been read, but only while the visitor still looks at this section and is not typing in a field.
      const advance = () => {
        if (committed !== element || !element.isConnected) return;
        if (!isSectionInView(element) || isMascotField(document.activeElement)) {
          beatTimer = window.setTimeout(advance, RETRY_MS);
          return;
        }
        play(element, beats, index + 1, isRevisit);
      };
      window.clearTimeout(beatTimer);
      beatTimer = window.setTimeout(advance, mascotConfig.arrivalDelayMs + duration + mascotConfig.beatPauseMs);
    };

    // Report a section and start its beats; a section that is visited again plays only its first beats.
    const commit = (element) => {
      if (!committed) openedAt = performance.now();
      committed = element;
      candidate = null;
      const key = element.dataset.guide;
      const isRevisit = visited.has(key);
      visited.add(key);
      const beats = script[key] ?? [];
      play(element, isRevisit ? beats.slice(0, mascotConfig.revisitBeatLimit) : beats, 0, isRevisit);
    };

    // Report the waiting section once it has stayed under the reading line for the whole settling time.
    const settle = () => {
      const reading = findReadingSection();
      if (!reading || reading !== candidate) return;
      // Let the greeting of the opening section finish before the mascot walks on.
      const remaining = openedAt + mascotConfig.greetingHoldMs - performance.now();
      if (committed === document.querySelector(STOP_SELECTOR) && remaining > 0) {
        settleTimer = window.setTimeout(settle, remaining);
        return;
      }
      commit(reading);
    };

    // Compare the section under the reading line with the reported one.
    const evaluate = () => {
      frame = 0;
      const reading = findReadingSection();
      // Nothing to report while the page has no sections, or when a replaced section left the page.
      if (!reading) return;
      if (reading === committed) {
        window.clearTimeout(settleTimer);
        candidate = null;
        return;
      }
      // The first section of a page is reported at once; later ones must settle so a fast scroll does not send the mascot everywhere.
      if (!committed || !committed.isConnected) {
        commit(reading);
        return;
      }
      if (reading !== candidate) {
        candidate = reading;
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(settle, mascotConfig.settleMs);
      }
    };

    // Request one evaluation per animation frame at most.
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(evaluate);
    };

    // Forget the stop of the previous page; the page below renders its own sections.
    setStop(null);
    request();

    // Pages are loaded on demand, so watch the main area for sections that appear after the first render.
    const main = document.querySelector('main');
    const observer = new MutationObserver(request);
    if (main) observer.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);

    // Remove the observer, the listeners and the pending work when the page changes or the mascot unmounts.
    return () => {
      window.clearTimeout(settleTimer);
      window.clearTimeout(beatTimer);
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [pathname]);

  // Expose the current stop to the component.
  return stop;
}
