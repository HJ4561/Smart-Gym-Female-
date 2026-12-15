// Import the animation primitives from the motion library.
import { motion, useReducedMotion } from "motion/react";
// Import the class merging helper.
import { cn } from "../../utils/cn";

// Delay in seconds between two consecutive words.
const WORD_DELAY = 0.03;

// Each word starts almost invisible and settles into the normal text colour.
const wordVariants = {
  hidden: { opacity: 0.12 },
  visible: (index) => ({
    opacity: 1,
    transition: { duration: 0.35, delay: index * WORD_DELAY },
  }),
};

// Render text blocks whose words appear one after another, as if the text were being written, once the group scrolls into view.
export default function WordReveal({
  // Text of every block, for example the paragraphs of a section or the items of a list.
  blocks,
  // Element that wraps all blocks, for example "div" or "ul".
  as: RootTag = "div",
  // Element used for each block, for example "p" or "li".
  blockAs: BlockTag = "p",
  // Optional element shown before the text of every block, such as a check mark.
  icon,
  // Number of words that appear before this group, so several groups can be written in sequence.
  startOffset = 0,
  // Classes of the wrapping element.
  className,
  // Classes added to every block on top of the default paragraph typography.
  blockClassName,
}) {
  // Detect users who prefer reduced motion so the animation can be skipped.
  const reduceMotion = useReducedMotion();
  // Shared typography of every block.
  const blockStyles = cn(
    "text-xs leading-relaxed text-muted sm:text-sm",
    blockClassName,
  );

  // Show the final text immediately when motion should be avoided.
  if (reduceMotion) {
    return (
      <RootTag className={className}>
        {blocks.map((block) => (
          <BlockTag key={block} className={blockStyles}>
            {icon}
            <span>{block}</span>
          </BlockTag>
        ))}
      </RootTag>
    );
  }

  // Pick the animated version of the wrapping element.
  const MotionRoot = motion[RootTag];
  // Running word counter so the delay continues from one block into the next.
  let wordIndex = startOffset;

  // Render every word as its own animated element.
  return (
    <MotionRoot
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
    >
      {blocks.map((block) => (
        <BlockTag key={block} className={blockStyles}>
          {icon}
          <span>
            {block.split(" ").map((word) => {
              // Position of this word in the whole sequence.
              const index = wordIndex;
              wordIndex += 1;
              return (
                <span key={index}>
                  <motion.span
                    custom={index}
                    variants={wordVariants}
                    className="inline-block"
                  >
                    {word}
                  </motion.span>{" "}
                </span>
              );
            })}
          </span>
        </BlockTag>
      ))}
    </MotionRoot>
  );
}
