// Render a headline where one phrase is emphasised, in brand gold by default.
export default function HighlightedText({
  text,
  highlight,
  highlightClassName = "text-gold",
}) {
  // Without a highlight phrase, return the plain text untouched.
  if (!highlight || !text.includes(highlight)) return text;
  // Split the sentence around the highlighted phrase.
  const [before, after] = text.split(highlight);
  // Return the text with the highlighted phrase wrapped in a styled span.
  return (
    <>
      {before}
      <span className={highlightClassName}>{highlight}</span>
      {after}
    </>
  );
}
