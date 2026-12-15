// Import the tuning values of the mascot.
import { mascotConfig } from '../data/mascot';

// Elements that the mascot must not stand on; each one counts with a weight, because covering a button or a field is worse than covering a line of text.
const SOLID_WEIGHTS = [
  ['a, button, input, select, textarea, summary', 3],
  ['h1, h2, h3, h4, h5, h6, p, li, label, dt, dd, th, td, figcaption', 1],
  ['img, picture, iframe, canvas, table, figure, [data-mascot-solid]', 1.5],
];
// Combined selector of every solid element.
const SOLID_SELECTOR = SOLID_WEIGHTS.map(([selector]) => selector).join(', ');

// Limit a number to a range.
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Read the weight of an element from the first group whose selector matches it.
function weightOf(element) {
  for (const [selector, weight] of SOLID_WEIGHTS) {
    if (element.matches(selector)) return weight;
  }
  return 1;
}

// Collect the rectangles of everything that is on screen and must stay uncovered, in screen coordinates.
// Decorative layers (hidden from assistive technology) and the mascot itself are left out, so backgrounds and glows never count as content.
function collectSolids(scope, ignore) {
  const solids = [];
  for (const element of scope.querySelectorAll(SOLID_SELECTOR)) {
    if (element.closest('[aria-hidden="true"]')) continue;
    if (ignore && (ignore === element || ignore.contains(element) || element.contains(ignore))) continue;
    const rect = element.getBoundingClientRect();
    // Ignore elements that are not laid out, that lie outside the screen, or that are still invisible because their entrance has not started.
    if (rect.width < 2 || rect.height < 2) continue;
    if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) continue;
    if (Number(getComputedStyle(element).opacity) < 0.05) continue;
    solids.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, weight: weightOf(element) });
  }
  return solids;
}

// Measure how much of the mascot body would cover the solid elements: the covered share of the body, weighted by the kind of element.
function coverage(box, solids) {
  const { spotPadding } = mascotConfig;
  const left = box.x - spotPadding;
  const top = box.y - spotPadding;
  const right = box.x + box.w + spotPadding;
  const bottom = box.y + box.h + spotPadding;
  const area = (right - left) * (bottom - top);
  let covered = 0;
  for (const solid of solids) {
    const width = Math.min(right, solid.right) - Math.max(left, solid.left);
    const height = Math.min(bottom, solid.bottom) - Math.max(top, solid.top);
    if (width > 0 && height > 0) covered += (width * height * solid.weight) / area;
  }
  return covered;
}

// Work out where the mascot stands when it points at an element from one of the four sides, in screen coordinates.
// Beside the element the shoulder is level with the middle of the element, so the arm reaches straight across.
export function targetPosition(rect, place, size, gap) {
  const centreX = rect.left + rect.width / 2;
  const centreY = rect.top + rect.height / 2;
  // The shoulder sits about two thirds down the body.
  const shoulder = size.h * 0.67;
  if (place === 'left') return { x: rect.left - size.w - gap, y: centreY - shoulder };
  if (place === 'right') return { x: rect.right + gap, y: centreY - shoulder };
  if (place === 'above') return { x: centreX - size.w / 2, y: rect.top - size.h - gap };
  return { x: centreX - size.w / 2, y: rect.bottom + gap };
}

// Choose the side from which the mascot points at an element: the one that covers the least and stays on screen, preferring the sides because the arm reaches across.
export function findTargetPlace(target, size, bounds, preferred) {
  // A script can demand one side, for example above a row of numbers.
  if (typeof preferred === 'string') return preferred;
  const { edgeGap, targetGap, topSafe, bottomSafe, overlapWeight } = mascotConfig;
  const rect = target.getBoundingClientRect();
  const solids = collectSolids(document.body, target);
  let best = { place: 'above', cost: Infinity };
  // A script can also limit the choice to a few sides; the cheapest of them wins.
  const sides = [['right', 0], ['left', 0.02], ['above', 0.08], ['below', 0.1]].filter(([place]) => !Array.isArray(preferred) || preferred.includes(place));
  for (const [place, bias] of sides) {
    const raw = targetPosition(rect, place, size, targetGap);
    const x = clamp(raw.x, bounds.left + edgeGap, bounds.right - size.w - edgeGap);
    const y = clamp(raw.y, topSafe, window.innerHeight - bottomSafe - size.h);
    // Moving the mascot away from its natural place (because of a screen edge or the header) makes the pointing hand miss the target.
    const drift = (Math.abs(x - raw.x) + Math.abs(y - raw.y)) / (size.w + size.h);
    const cost = coverage({ x, y, w: size.w, h: size.h }, solids) * overlapWeight + drift * 4 + bias;
    if (cost < best.cost) best = { place, cost };
  }
  return best.place;
}

// Find an empty place for the mascot inside the visible part of a section.
// The place is searched on a grid; the cheapest place covers no content and lies closest to the preferred side and height.
// The result is stored relative to the top-left corner of the section, so it stays valid while the page scrolls.
export function findFreeSpot(section, size, bounds, { side = 'right', level = 'middle' } = {}) {
  const { edgeGap, topSafe, bottomSafe, spotStep, overlapWeight, sidePull, levelPull } = mascotConfig;
  const rect = section.getBoundingClientRect();
  const solids = collectSolids(document.body, null);

  // Horizontal range of the candidates: the whole width of the page.
  const minX = bounds.left + edgeGap;
  const maxX = Math.max(bounds.right - size.w - edgeGap, minX);
  // Vertical range: the visible part of the section, widened by half a body so short sections still offer a place on their edges.
  const visibleTop = Math.max(rect.top - size.h / 2, topSafe);
  const visibleBottom = Math.min(rect.bottom + size.h / 2, window.innerHeight - bottomSafe);
  const minY = Math.min(visibleTop, visibleBottom - size.h);
  const maxY = Math.max(visibleBottom - size.h, minY);

  // Horizontal extent of the content of the section, so a mascot that prefers a side stands just beside the content instead of hiding in the corner of the screen.
  let contentLeft = Infinity;
  let contentRight = -Infinity;
  for (const solid of solids) {
    if (solid.bottom < rect.top || solid.top > rect.bottom) continue;
    if (solid.right - solid.left > bounds.right - bounds.left - 2 * edgeGap) continue;
    contentLeft = Math.min(contentLeft, solid.left);
    contentRight = Math.max(contentRight, solid.right);
  }
  const hasContent = contentLeft < contentRight;
  const nearLeft = hasContent ? clamp(contentLeft - size.w - mascotConfig.contentGap, minX, maxX) : minX;
  const nearRight = hasContent ? clamp(contentRight + mascotConfig.contentGap, minX, maxX) : maxX;

  // Preferred coordinates of the side and of the height.
  const preferredX = side === 'left' ? nearLeft : side === 'center' ? (minX + maxX) / 2 : nearRight;
  const preferredY = level === 'top' ? minY : level === 'bottom' ? maxY : (minY + maxY) / 2;
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);

  let best = { x: preferredX, y: preferredY, cost: Infinity };
  for (let y = minY; y <= maxY + 0.5; y += spotStep) {
    for (let x = minX; x <= maxX + 0.5; x += spotStep) {
      const covered = coverage({ x, y, w: size.w, h: size.h }, solids);
      const cost = covered * overlapWeight + (Math.abs(x - preferredX) / spanX) * sidePull + (Math.abs(y - preferredY) / spanY) * levelPull;
      if (cost < best.cost) best = { x, y, cost };
    }
  }
  return { dx: best.x - rect.left, dy: best.y - rect.top };
}
