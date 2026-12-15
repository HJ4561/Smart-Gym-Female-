// Import React helpers.
import { useEffect, useState, useSyncExternalStore } from "react";
// Import the animation helpers.
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
// Import the icons of the four kinds and the close button.
import {
  MdCheckCircle,
  MdClose,
  MdInfoOutline,
  MdOutlineErrorOutline,
  MdWarningAmber,
} from "react-icons/md";
// Import the class merging helper.
import { cn } from "../../utils/cn";
// Import the toast store and its settings.
import {
  TOAST_MAX_VISIBLE,
  dismissToast,
  getToasts,
  pauseToasts,
  registerToaster,
  resumeToasts,
  subscribeToasts,
} from "../../utils/toastStore";
import { t as tr } from '../../i18n/translate';

// Look of every kind on the white card (white surface, gold-soft border, warm shadow and muted text come from the site theme): the icon, the colour of the side bar, the soft tint behind the icon and the colour of the progress bar.
const KINDS = {
  success: {
    Icon: MdCheckCircle,
    accent: "border-l-emerald-500",
    tint: "bg-emerald-50 text-emerald-600",
    bar: "bg-emerald-500",
  },
  info: {
    Icon: MdInfoOutline,
    accent: "border-l-sky-500",
    tint: "bg-sky-50 text-sky-600",
    bar: "bg-sky-500",
  },
  warning: {
    Icon: MdWarningAmber,
    accent: "border-l-amber-500",
    tint: "bg-amber-50 text-amber-600",
    bar: "bg-amber-500",
  },
  error: {
    Icon: MdOutlineErrorOutline,
    accent: "border-l-red-500",
    tint: "bg-red-50 text-red-600",
    bar: "bg-red-500",
  },
};

// Spring that the video of the design guide uses: damping 20, stiffness 180.
const SPRING = { type: "spring", damping: 20, stiffness: 180 };

// One toast card: icon, message, optional description, repeat counter, close button and the bar that shows the time left.
function ToastCard({ item, paused, reduceMotion }) {
  const { Icon, accent, tint, bar } = KINDS[item.type];
  // A toast with no end (an error) shows no progress bar.
  const timed = Number.isFinite(item.duration);
  return (
    <motion.li
      layout={!reduceMotion}
      initial={
        reduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }
      }
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 48, scale: 0.96 }}
      transition={reduceMotion ? { duration: 0.12 } : SPRING}
      // An error interrupts assistive technology; the other kinds are announced politely.
      role={item.type === "error" ? "alert" : "status"}
      className={cn(
        "pointer-events-auto relative overflow-hidden rounded-2xl border border-gold-soft border-l-4 bg-white text-charcoal shadow-card-hover",
        accent,
      )}
    >
      <div className="flex items-start gap-3 py-3 pl-3 pr-2.5">
        {/* Icon in a softly tinted square. */}
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 grid size-7 shrink-0 place-items-center rounded-xl",
            tint,
          )}
        >
          <Icon className="size-4" />
        </span>
        {/* Message, optional description and the counter of a repeated message. */}
        <div className="min-w-0 flex-1">
          <p className="break-words text-[13px] font-semibold leading-snug">
            {item.message}
            {item.count > 1 && (
              <span className="ml-1.5 rounded-full bg-gold-soft px-1.5 py-0.5 text-[10px] font-bold text-gold-dark align-middle">
                ×{item.count}
              </span>
            )}
          </p>
          {item.description && (
            <p className="mt-0.5 break-words text-xs leading-snug text-muted">
              {item.description}
            </p>
          )}
        </div>
        {/* Close button. */}
        <button
          type="button"
          aria-label={tr("Dismiss notification")}
          onClick={() => dismissToast(item.id)}
          className="grid size-6 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-cream hover:text-charcoal focus-visible:outline-2 focus-visible:outline-gold"
        >
          <MdClose aria-hidden="true" className="size-4" />
        </button>
      </div>
      {/* Thick bar on a pale track, so the time left is easy to read; the bar shrinks while the time runs, restarts when the toast is updated or repeated, and stops while the stack is paused. */}
      {timed && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1.5 bg-cream"
        >
          <span
            key={`${item.id}-${item.key}`}
            className={cn("toast-progress block h-full w-full", bar)}
            style={{
              animationDuration: `${item.duration}ms`,
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </span>
      )}
    </motion.li>
  );
}

// The stack of toasts: mount it once near the root of the application.
export default function Toaster() {
  // Read the list of toasts from the store.
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getToasts);
  // Whether the pointer or the keyboard focus is inside the stack, or the tab is hidden; the time stops meanwhile.
  const [hovered, setHovered] = useState(false);
  const [hidden, setHidden] = useState(false);
  const reduceMotion = useReducedMotion();
  const paused = hovered || hidden;

  // Tell the store that a Toaster exists, so notices can use toasts instead of inline messages.
  useEffect(() => registerToaster(), []);

  // Pause the timers while the person reads and resume them afterwards.
  useEffect(() => {
    if (paused) pauseToasts();
    else resumeToasts();
  }, [paused]);

  // Pause while the tab is in the background, so a message is not lost unseen.
  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Only the newest toasts are drawn; the older ones wait behind them with their timers running, and they appear as the front ones leave.
  const visible = toasts.slice(0, TOAST_MAX_VISIBLE);

  return (
    // Fixed region at the bottom right of large screens and the bottom of phones, above the home bar.
    <section
      aria-label={tr("Notifications")}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:right-4 sm:justify-end sm:px-0"
    >
      {/* Reversed column: the newest toast sits at the bottom corner and older ones stack upwards. */}
      <ol className="flex w-full max-w-sm flex-col-reverse gap-2">
        <AnimatePresence initial={false} mode="popLayout">
          {visible.map((item) => (
            <ToastCard
              key={item.id}
              item={item}
              paused={paused}
              reduceMotion={reduceMotion}
            />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
}
