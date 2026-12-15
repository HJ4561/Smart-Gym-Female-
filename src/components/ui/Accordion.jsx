// Import React state.
import { useState } from "react";
// Import the single row component.
import AccordionItem from "./AccordionItem";

// Vertical list of questions where only one answer is open at a time.
export default function Accordion({
  items,
  idPrefix = "faq",
  defaultOpen = 0,
}) {
  // Track which row is currently expanded (null means all closed).
  const [openIndex, setOpenIndex] = useState(defaultOpen);

  // Render one accordion row per item.
  return (
    <div className="flex flex-col gap-1.5">
      {items.map((item, index) => (
        <AccordionItem
          key={item.question}
          id={`${idPrefix}-${index}`}
          index={index}
          question={item.question}
          answer={item.answer}
          isOpen={openIndex === index}
          // Clicking an open row closes it, otherwise it opens the clicked row.
          onToggle={() => setOpenIndex(openIndex === index ? null : index)}
        />
      ))}
    </div>
  );
}
