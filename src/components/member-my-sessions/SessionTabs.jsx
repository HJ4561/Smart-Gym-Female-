// Import the texts.
import { mySessionsText } from "../../data/member/mySessions";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Identifier of the panel that the tabs control.
export const SESSIONS_PANEL_ID = "my-sessions-panel";

// Segmented control that switches between the upcoming sessions and the history; the arrow keys move between the tabs.
export default function SessionTabs({
  tab,
  onChange,
  upcomingCount,
  historyCount,
}) {
  // Read the texts of the tabs.
  const { label, upcoming, history } = mySessionsText.tabs;
  // The two tabs with their counts.
  const items = [
    { id: "upcoming", text: `${upcoming} (${upcomingCount})` },
    { id: "history", text: `${history} (${historyCount})` },
  ];

  // Move to the other tab when an arrow key is pressed.
  const handleKeyDown = (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next =
      event.key === "ArrowLeft" || event.key === "Home"
        ? items[0].id
        : items[1].id;
    onChange(next);
    document.getElementById(`my-sessions-tab-${next}`)?.focus();
  };

  // Render both tabs inside one labelled tab list.
  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="inline-flex max-w-full gap-1 rounded-xl bg-white p-1 shadow-card"
    >
      {items.map((item) => {
        const selected = tab === item.id;
        return (
          <button
            key={item.id}
            id={`my-sessions-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={SESSIONS_PANEL_ID}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider transition-colors sm:px-4 sm:text-xs",
              selected
                ? "bg-gold text-charcoal shadow-gold"
                : "text-muted hover:bg-gold-soft hover:text-charcoal",
            )}
          >
            {item.text}
          </button>
        );
      })}
    </div>
  );
}
