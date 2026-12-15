// Import the React hooks used to keep references and to run the animation loop.
import { useEffect, useRef } from 'react';
// Import the tuning values of the mascot.
import { mascotConfig } from '../data/mascot';
// Import the helper that recognises form controls.
import { isMascotField } from '../utils/mascotFields';
// Import the sender of the signal that tells the mascot to speak.
import { MASCOT_SIGNAL, notifyMascot } from '../utils/mascotEvents';
// Import the helpers that find an empty place to stand and the side from which an element is pointed at.
import { findFreeSpot, findTargetPlace, targetPosition } from '../utils/mascotSpot';

// Limit a number to a range.
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Geometry of the drawing, in the units of its view box: the size of the box and the place of the shoulders that the pointing arms turn around.
const VIEW_BOX = 64;
const SHOULDER_Y = 43;
const LEFT_SHOULDER_X = 16;
const RIGHT_SHOULDER_X = 48;
// Largest angle in degrees that a pointing arm turns away from straight out to the side.
const POINT_LIMIT = 100;

// Advance a damped spring one step: the value is pulled towards the target and overshoots slightly, which makes parts such as the antenna wobble.
function stepSpring(spring, target, stiffness, damping, dt) {
  spring.velocity += (stiffness * (target - spring.value) - damping * spring.velocity) * dt;
  spring.value += spring.velocity * dt;
}

// Move the mascot like a shop assistant who guides the visitor: it walks to an empty place in the section that is being read, walks up to a button or a field
// and points at it with its hand, and sits beside the form field that has focus. It lives inside the page, so it scrolls together with the content and never follows the scroll position by itself.
// The pointing flag tells that the hand should be shown, so the arm and the glow of the target appear only while the message is spoken.
export function useMascotMotion(stop, isPointing, isPinned = false, onPinChange = null) {
  // Reference to the wrapper that is moved around the page.
  const rootRef = useRef(null);
  // Reference to the speech bubble that is kept inside the visible area.
  const bubbleRef = useRef(null);
  // Functions created by the animation effect: one places the mascot at a new beat, the other switches the pointing hand on and off.
  const controlRef = useRef(null);
  // Always the newest callback that reports a parked or released mascot.
  const pinCallbackRef = useRef(onPinChange);
  pinCallbackRef.current = onPinChange;

  // Start the movement once the elements exist and stop it when the mascot unmounts.
  useEffect(() => {
    const root = rootRef.current;
    const bubble = bubbleRef.current;
    if (!root || !bubble) return undefined;

    const cfg = mascotConfig;
    // Read the motion preference of the visitor's system; with reduced motion the mascot jumps instead of walking.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Mutable animation state that never needs to trigger a React render.
    const state = {
      pos: { x: 0, y: 0 },
      tilt: 0,
      look: { x: 0, y: 0 },
      sway: { value: 0, velocity: 0 },
      arm: { value: 0, velocity: 0 },
      lookTarget: null,
      pointTarget: null,
      pointing: false,
      highlighted: null,
      stop: null,
      plan: null,
      field: null,
      isPlaced: false,
      size: { w: 56, h: 62, bubbleW: 0, bubbleH: 0 },
      frame: 0,
      lastTime: 0,
      popTimer: 0,
      replanTimer: 0,
      // Manual control: the visitor can drag the mascot and park it; the pin is its place in page coordinates.
      pinned: false,
      dragging: false,
      pin: { x: 0, y: 0 },
    };

    // Origin of the coordinate system of the mascot: the top-left corner of the element that positions it.
    const getOrigin = () => root.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 };

    // Read the current sizes of the mascot and of its bubble.
    const measure = () => {
      state.size = {
        w: root.offsetWidth,
        h: root.offsetHeight,
        bubbleW: bubble.offsetWidth,
        bubbleH: bubble.offsetHeight,
      };
    };

    // Area of the page that the mascot may walk on, in screen coordinates.
    const getBounds = () => {
      const rect = (root.offsetParent ?? document.documentElement).getBoundingClientRect();
      return { left: rect.left, right: rect.right };
    };

    // Decide where the mascot stands for a beat: next to the element that it points at, or on an empty place of the section.
    const buildPlan = (current) => {
      const section = current.element;
      const target = current.target?.isConnected ? current.target : null;
      const bounds = getBounds();
      if (target) return { section, target, glow: current.beat?.glow !== false, place: findTargetPlace(target, state.size, bounds, current.beat?.place) };
      const spot = findFreeSpot(section, state.size, bounds, { side: current.beat?.side, level: current.beat?.level });
      return { section, target: null, dx: spot.dx, dy: spot.dy };
    };

    // Show the glow on the element that is pointed at, only while the hand is out; remove it from the element that was pointed at before.
    const syncHighlight = () => {
      const wanted = state.pointing && !state.pinned && state.plan?.target && state.plan.glow !== false ? state.plan.target : null;
      if (state.highlighted === wanted) return;
      if (state.highlighted) delete state.highlighted.dataset.mascotPointed;
      if (wanted) wanted.dataset.mascotPointed = 'true';
      state.highlighted = wanted;
    };

    // Work out where the mascot wants to be and what its eyes should look at; the result is null while there is nowhere to stand.
    const computeTarget = () => {
      const { w, h } = state.size;
      const origin = getOrigin();
      const parent = root.offsetParent ?? document.documentElement;
      const maxX = Math.max(parent.clientWidth - w - cfg.edgeGap, cfg.edgeGap);
      const maxY = Math.max(parent.clientHeight - h - cfg.edgeGap, cfg.edgeGap);
      let x;
      let y;
      let lookTarget = null;
      state.pointTarget = null;

      // A mascot that the visitor holds or has parked stays exactly where it was put.
      if (state.dragging || state.pinned) {
        state.lookTarget = null;
        return { x: clamp(state.pin.x, cfg.edgeGap, maxX), y: clamp(state.pin.y, cfg.edgeGap, maxY) };
      }

      // Forget a focused field that has been removed from the page, and a section or a target that has left the page.
      if (state.field && !state.field.isConnected) state.field = null;
      if (state.plan && (!state.plan.section.isConnected || (state.plan.target && !state.plan.target.isConnected))) state.plan = null;
      const fieldRect = state.field ? state.field.getBoundingClientRect() : null;

      if (fieldRect && (fieldRect.width > 0 || fieldRect.height > 0)) {
        // Sit inside the right end of the focused field, where it covers no text and no neighbouring element.
        // Controls with a built-in button at the right edge, such as a list arrow, get a wider inset.
        const inset = cfg.fieldInset[state.field.type] ?? cfg.fieldInset.default;
        x = fieldRect.right - origin.left - w - inset;
        // Tall fields such as text areas keep the mascot near their top edge; other fields centre it vertically.
        y = fieldRect.height > 80 ? fieldRect.top - origin.top + cfg.fieldGap : fieldRect.top - origin.top + fieldRect.height / 2 - h / 2;
        lookTarget = { x: fieldRect.left - origin.left + fieldRect.width / 2, y: fieldRect.top - origin.top + fieldRect.height / 2 };
      } else if (state.plan) {
        const { plan } = state;
        if (plan.target) {
          // Stand beside, above or below the element that is pointed at, and look at its middle.
          const rect = plan.target.getBoundingClientRect();
          const spot = targetPosition(rect, plan.place, state.size, cfg.targetGap);
          x = spot.x - origin.left;
          y = spot.y - origin.top;
          lookTarget = { x: rect.left + rect.width / 2 - origin.left, y: rect.top + rect.height / 2 - origin.top };
          state.pointTarget = lookTarget;
        } else {
          // Stand on the empty place that was found in the section, and look across the section.
          const rect = plan.section.getBoundingClientRect();
          x = rect.left - origin.left + plan.dx;
          y = rect.top - origin.top + plan.dy;
          lookTarget = { x: rect.left - origin.left + rect.width / 2, y: y + h / 2 };
        }
      } else {
        return null;
      }

      state.lookTarget = lookTarget;
      return { x: clamp(x, cfg.edgeGap, maxX), y: clamp(y, cfg.edgeGap, maxY) };
    };

    // Tell whether the mascot is currently inside the visible part of the screen.
    const isOnScreen = () => {
      const origin = getOrigin();
      const { w, h } = state.size;
      const left = state.pos.x + origin.left;
      const top = state.pos.y + origin.top;
      return left + w > 0 && left < window.innerWidth && top + h > 0 && top < window.innerHeight;
    };

    // Play the short pop-in animation that hides a jump to a far away place.
    const pop = () => {
      window.clearTimeout(state.popTimer);
      root.dataset.pop = 'false';
      // Reading the width forces the browser to apply the reset, so the animation can start again.
      void root.offsetWidth;
      root.dataset.pop = 'true';
      state.popTimer = window.setTimeout(() => {
        root.dataset.pop = 'false';
      }, cfg.popMs);
    };

    // Write the current position, lean, eye direction and bubble placement to the element as CSS variables.
    const apply = () => {
      const { pos, tilt, look, size, sway, arm } = state;
      const origin = getOrigin();
      root.style.setProperty('--mascot-x', `${pos.x.toFixed(1)}px`);
      root.style.setProperty('--mascot-y', `${pos.y.toFixed(1)}px`);
      root.style.setProperty('--mascot-tilt', `${tilt.toFixed(2)}deg`);
      root.style.setProperty('--antenna-sway', `${sway.value.toFixed(2)}deg`);
      root.style.setProperty('--arm-left', `${arm.value.toFixed(2)}deg`);
      root.style.setProperty('--arm-right', `${(-arm.value).toFixed(2)}deg`);
      root.style.setProperty('--look-x', `${(look.x * cfg.lookRange).toFixed(2)}px`);
      root.style.setProperty('--look-y', `${(look.y * cfg.lookRange).toFixed(2)}px`);

      // Keep the bubble centred over the mascot while it stays inside the screen, and point its tail at the mascot.
      const view = document.documentElement;
      const centre = pos.x + origin.left + size.w / 2;
      const maxLeft = Math.max(view.clientWidth - size.bubbleW - cfg.edgeGap, cfg.edgeGap);
      // Beside a target the bubble opens away from it, so it never lies over the element that is explained.
      const targetSide = !state.field && !state.pinned ? state.plan?.place : null;
      let wantedLeft = centre - size.bubbleW / 2;
      if (targetSide === 'left') wantedLeft = pos.x + origin.left + size.w + 8 - size.bubbleW;
      else if (targetSide === 'right') wantedLeft = pos.x + origin.left - 8;
      const left = clamp(wantedLeft, cfg.edgeGap, maxLeft);
      const tail = clamp(centre - left, 14, Math.max(size.bubbleW - 14, 14));
      root.style.setProperty('--bubble-shift', `${(left - pos.x - origin.left).toFixed(1)}px`);
      root.style.setProperty('--bubble-tail', `${tail.toFixed(1)}px`);
      // Turn the pointing arm towards the target: the arm on the side of the target reaches out and turns until the hand is aimed at the middle of the target.
      let pointSide = 'none';
      if (state.pointing && state.pointTarget) {
        const scale = size.w / VIEW_BOX;
        const isRight = state.pointTarget.x >= pos.x + size.w / 2;
        const shoulderX = pos.x + (isRight ? RIGHT_SHOULDER_X : LEFT_SHOULDER_X) * scale;
        const shoulderY = pos.y + SHOULDER_Y * scale;
        const deltaX = state.pointTarget.x - shoulderX;
        const deltaY = state.pointTarget.y - shoulderY;
        // The left arm is drawn pointing left, so its angle is measured from the left.
        const radians = isRight ? Math.atan2(deltaY, deltaX) : Math.atan2(-deltaY, -deltaX);
        const degrees = clamp((radians * 180) / Math.PI, -POINT_LIMIT, POINT_LIMIT);
        root.style.setProperty(isRight ? '--point-right' : '--point-left', `${degrees.toFixed(1)}deg`);
        pointSide = isRight ? 'right' : 'left';
      }
      root.dataset.point = pointSide;
      // Tell the drawing on which side of the section the mascot stands, so the arm that faces the content is the one that opens.
      const section = state.plan?.section.getBoundingClientRect();
      const middle = section ? section.left + section.width / 2 : window.innerWidth / 2;
      root.dataset.side = centre < middle ? 'left' : 'right';
      syncHighlight();

      // Show the bubble above the mascot, or below it when there is no room between the header and the mascot.
      const hasRoomAbove = pos.y + origin.top - size.bubbleH - cfg.bubbleGap >= cfg.topSafe;
      // Under a target the bubble also goes below the mascot, when there is room, so it never covers the target.
      const frame = root.offsetParent ?? document.documentElement;
      const hasRoomBelow = pos.y + size.h + cfg.bubbleGap + size.bubbleH + 24 <= frame.clientHeight;
      const prefersBelow = !state.field && !state.pinned && state.plan?.place === 'below' && hasRoomBelow;
      root.dataset.bubble = hasRoomAbove && !prefersBelow ? 'above' : 'below';
    };

    // Run one animation step: walk towards the target with a smooth delay.
    const step = (now) => {
      state.frame = 0;
      const target = computeTarget();
      // Wait until a section or a field gives the mascot a place to stand.
      if (!target) return;
      // Appear at the first place without walking.
      if (!state.isPlaced) {
        state.isPlaced = true;
        state.pos = { x: target.x, y: target.y };
        apply();
        root.dataset.ready = 'true';
        schedule();
        return;
      }
      const dt = Math.min((now - state.lastTime) / 1000 || 0.016, 0.05);
      state.lastTime = now;
      const isReduced = reduceMotion.matches;
      // Frame-rate independent easing factors; reduced motion uses 1 so the mascot jumps straight to the target.
      const follow = isReduced ? 1 : 1 - Math.exp(-dt * cfg.followSpeed);
      const lookEase = isReduced ? 1 : 1 - Math.exp(-dt * cfg.lookSpeed);
      const tiltEase = 1 - Math.exp(-dt * cfg.tiltSpeed);

      // Move the body towards the target, never faster than the walking speed limit.
      const previousX = state.pos.x;
      const previousY = state.pos.y;
      let moveX = (target.x - state.pos.x) * follow;
      let moveY = (target.y - state.pos.y) * follow;
      const limit = cfg.maxSpeed * dt;
      const distance = Math.hypot(moveX, moveY);
      if (!isReduced && distance > limit && distance > 0) {
        moveX = (moveX / distance) * limit;
        moveY = (moveY / distance) * limit;
      }
      state.pos.x += moveX;
      state.pos.y += moveY;
      const velocityX = dt > 0 ? (state.pos.x - previousX) / dt : 0;
      const velocityY = dt > 0 ? (state.pos.y - previousY) / dt : 0;

      // Lean into the direction of travel, then straighten up again.
      const tiltTarget = isReduced ? 0 : clamp(velocityX / cfg.tiltDivisor, -cfg.maxTilt, cfg.maxTilt);
      state.tilt += (tiltTarget - state.tilt) * tiltEase;

      // The antenna trails behind the direction of travel and the arms swing up with the speed; both are springs, so they wobble after the mascot stops.
      if (isReduced) {
        state.sway = { value: 0, velocity: 0 };
        state.arm = { value: 0, velocity: 0 };
      } else {
        const speed = Math.hypot(velocityX, velocityY);
        stepSpring(state.sway, clamp(-velocityX / cfg.swayDivisor, -cfg.maxSway, cfg.maxSway), cfg.swayStiffness, cfg.swayDamping, dt);
        stepSpring(state.arm, clamp(speed / cfg.armDivisor, 0, cfg.maxArm), cfg.armStiffness, cfg.armDamping, dt);
      }

      // Turn the eyes towards the target, or to the front when there is nothing to look at.
      let lookX = 0;
      let lookY = 0;
      if (state.lookTarget) {
        lookX = clamp((state.lookTarget.x - (state.pos.x + state.size.w / 2)) / cfg.lookDistance, -1, 1);
        lookY = clamp((state.lookTarget.y - (state.pos.y + state.size.h / 2)) / cfg.lookDistance, -1, 1);
      }
      state.look.x += (lookX - state.look.x) * lookEase;
      state.look.y += (lookY - state.look.y) * lookEase;

      apply();

      // Keep animating until the mascot has settled; the loop then sleeps until something changes.
      const isSettled =
        Math.abs(target.x - state.pos.x) < 0.2 &&
        Math.abs(target.y - state.pos.y) < 0.2 &&
        Math.abs(state.tilt) < 0.05 &&
        Math.abs(state.sway.value) < 0.05 &&
        Math.abs(state.sway.velocity) < 0.5 &&
        Math.abs(state.arm.value) < 0.05 &&
        Math.abs(state.arm.velocity) < 0.5 &&
        Math.abs(lookX - state.look.x) < 0.01 &&
        Math.abs(lookY - state.look.y) < 0.01;
      if (!isSettled) schedule();
    };

    // Request the next animation step unless one is already waiting.
    function schedule() {
      if (state.frame) return;
      state.lastTime = performance.now();
      state.frame = window.requestAnimationFrame(step);
    }

    // Search the place of the current beat again; entrance animations and late images move the content, so the first choice can become outdated.
    const replan = () => {
      const current = state.stop;
      if (!current || !current.element.isConnected || state.field) return;
      measure();
      state.plan = buildPlan(current);
      syncHighlight();
      schedule();
    };

    // Send the mascot to a beat; it walks when it is still on screen and pops in next to the place when it was left far behind.
    const place = (nextStop) => {
      window.clearTimeout(state.replanTimer);
      state.stop = nextStop;
      if (!nextStop || !nextStop.element.isConnected) {
        state.plan = null;
        syncHighlight();
        schedule();
        return;
      }
      measure();
      state.plan = buildPlan(nextStop);
      syncHighlight();
      if (state.isPlaced && !isOnScreen()) {
        const target = computeTarget();
        if (target) {
          state.pos = { x: target.x, y: target.y };
          pop();
        }
      }
      schedule();
      state.replanTimer = window.setTimeout(replan, cfg.replanMs);
    };

    // Put the pointing hand out or take it back in.
    const setPointing = (value) => {
      state.pointing = value;
      syncHighlight();
      schedule();
    };

    // Park the mascot (it keeps its place) or release it (it walks back to the section that is being read).
    const setPinned = (value) => {
      state.pinned = value;
      if (!value) {
        state.dragging = false;
        delete root.dataset.dragging;
        if (state.stop?.element.isConnected && !state.field) {
          measure();
          state.plan = buildPlan(state.stop);
        }
      }
      syncHighlight();
      schedule();
    };

    controlRef.current = { place, setPointing, setPinned };

    // Manual control: the visitor drags the mascot by its body, and it stays where it is dropped; a double tap sends it back to guiding.
    const grip = root.querySelector('[data-mascot-grip]');
    const drag = { id: null, startX: 0, startY: 0, offsetX: 0, offsetY: 0, lastX: 0, lastY: 0, moved: false, scrollTimer: 0, lastTap: 0 };
    // Convert the pointer position into the place of the mascot, so it keeps the grip point it was picked up by.
    const pinFromPointer = () => {
      const origin = getOrigin();
      state.pin = { x: drag.lastX - origin.left - drag.offsetX, y: drag.lastY - origin.top - drag.offsetY };
    };
    // Scroll the page while the mascot is held near the top or the bottom of the screen, so it can be carried far.
    const autoScroll = () => {
      if (!drag.moved) return;
      let amount = 0;
      if (drag.lastY < cfg.topSafe + 24) amount = -16;
      else if (drag.lastY > window.innerHeight - 70) amount = 16;
      if (!amount) return;
      window.scrollBy(0, amount);
      pinFromPointer();
      schedule();
    };
    const handleGripDown = (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const origin = getOrigin();
      grip.setPointerCapture(event.pointerId);
      Object.assign(drag, {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        offsetX: event.clientX - (origin.left + state.pos.x),
        offsetY: event.clientY - (origin.top + state.pos.y),
        moved: false,
      });
      event.preventDefault();
    };
    const handleGripMove = (event) => {
      if (event.pointerId !== drag.id) return;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      // A tiny movement is still a tap, not a drag.
      if (!drag.moved) {
        if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
        drag.moved = true;
        state.dragging = true;
        state.pinned = true;
        state.pin = { x: state.pos.x, y: state.pos.y };
        root.dataset.dragging = 'true';
        pinCallbackRef.current?.(true);
        drag.scrollTimer = window.setInterval(autoScroll, 16);
      }
      pinFromPointer();
      schedule();
    };
    const handleGripUp = (event) => {
      if (event.pointerId !== drag.id) return;
      drag.id = null;
      window.clearInterval(drag.scrollTimer);
      if (grip.hasPointerCapture(event.pointerId)) grip.releasePointerCapture(event.pointerId);
      if (drag.moved) {
        // Dropped: keep the mascot at its (screen-clamped) place and let it say that it will wait there.
        state.dragging = false;
        delete root.dataset.dragging;
        const settled = computeTarget();
        if (settled) state.pin = settled;
        schedule();
        notifyMascot(MASCOT_SIGNAL.PARKED);
        return;
      }
      // A second quick tap on a parked mascot releases it.
      const now = performance.now();
      if (state.pinned && now - drag.lastTap < 350) pinCallbackRef.current?.(false);
      drag.lastTap = now;
    };
    grip?.addEventListener('pointerdown', handleGripDown);
    grip?.addEventListener('pointermove', handleGripMove);
    grip?.addEventListener('pointerup', handleGripUp);
    grip?.addEventListener('pointercancel', handleGripUp);

    // Sit beside a form field while it has focus.
    const handleFocusIn = (event) => {
      if (isMascotField(event.target)) {
        state.field = event.target;
        schedule();
      }
    };
    // Go back to the section when the field loses focus.
    const handleFocusOut = (event) => {
      if (event.target === state.field) {
        state.field = null;
        schedule();
      }
    };
    // Recalculate sizes and position when the window changes size.
    const handleResize = () => {
      measure();
      schedule();
      // Wait until the window stops changing before the place is searched again.
      window.clearTimeout(state.replanTimer);
      state.replanTimer = window.setTimeout(replan, 250);
    };

    // Measure the elements; the mascot becomes visible as soon as it has a place to stand.
    measure();

    // Re-measure whenever the bubble text changes its size, and re-place the mascot when the page content changes its height.
    const bubbleObserver = new ResizeObserver(() => {
      measure();
      schedule();
    });
    bubbleObserver.observe(bubble);
    const main = document.querySelector('main');
    const pageObserver = new ResizeObserver(schedule);
    if (main) pageObserver.observe(main);

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', handleResize);

    // Stop the animation and remove every listener when the mascot unmounts.
    return () => {
      controlRef.current = null;
      window.clearInterval(drag.scrollTimer);
      grip?.removeEventListener('pointerdown', handleGripDown);
      grip?.removeEventListener('pointermove', handleGripMove);
      grip?.removeEventListener('pointerup', handleGripUp);
      grip?.removeEventListener('pointercancel', handleGripUp);
      state.pointing = false;
      syncHighlight();
      window.clearTimeout(state.popTimer);
      window.clearTimeout(state.replanTimer);
      window.cancelAnimationFrame(state.frame);
      bubbleObserver.disconnect();
      pageObserver.disconnect();
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Send the mascot to every new beat that the guide reports.
  useEffect(() => {
    controlRef.current?.place(stop);
  }, [stop]);

  // Follow the parked or released state that the component holds.
  useEffect(() => {
    controlRef.current?.setPinned(isPinned);
  }, [isPinned]);

  // Put the hand out while a message about a target is spoken.
  useEffect(() => {
    controlRef.current?.setPointing(isPointing);
  }, [isPointing]);

  // Hand the references to the component.
  return { rootRef, bubbleRef };
}
