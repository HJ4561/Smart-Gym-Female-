// Import the icons used inside the card.
import {
  MdAdd,
  MdAutoStories,
  MdCalendarMonth,
  MdSchedule,
} from "react-icons/md";
// Import the router link used by the "Read Article" action.
import { Link } from "react-router-dom";
// Import shared pieces.
import SmartImage from "../ui/SmartImage";
// Import the category icon registry.
import { categoryIcons } from "../../data/insights";
// Import helpers.
import { formatDate } from "../../utils/formatDate";
import { buildArticlePath } from "../../constants/routes";
import { t as tr } from '../../i18n/translate';

// Outline of the whole card on a 100 x 100 grid: large rounded corners and gently waving left and right sides.
const CARD_SHAPE =
  "M9 0 H91 C96 0 100 4 100 10 C100 28 96.5 36 96.5 52 C96.5 68 100 76 100 90 C100 96 96 100 91 100 H9 C4 100 0 96 0 90 C0 76 3.5 68 3.5 52 C3.5 36 0 28 0 10 C0 4 4 0 9 0 Z";
// Outline of the photo panel on a 100 x 100 grid: a flat left side and a flowing S-shaped right edge.
const PHOTO_SHAPE = "M0 0 H88 C100 8 100 30 95 48 C89 65 83 82 91 100 H0 Z";
// Only the flowing right edge of the photo panel, used to draw the thin light line beside the photo.
const PHOTO_EDGE = "M88 0 C100 8 100 30 95 48 C89 65 83 82 91 100";

// Build the inline style that stretches a 100 x 100 outline over an element of any size.
function createMaskStyle(shape) {
  // Wrap the outline in an SVG data URI that is allowed to stretch in both directions.
  const mask = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${shape}'/></svg>`,
  )}")`;
  // Return the standard and the prefixed mask properties so every modern browser applies it.
  return {
    WebkitMaskImage: mask,
    maskImage: mask,
    WebkitMaskSize: "100% 100%",
    maskSize: "100% 100%",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  };
}

// Prepared mask styles, created once instead of on every render.
const cardMaskStyle = createMaskStyle(CARD_SHAPE);
const photoMaskStyle = createMaskStyle(PHOTO_SHAPE);

// Shared classes of the circular outlined badges displayed at the bottom of the card.
const badgeClasses =
  "grid size-8 place-items-center rounded-full border border-white/25 text-gold transition-colors duration-300 group-hover:border-gold/70";

// Dark glass article card whose outline, photo and border all follow the same flowing organic shape.
export default function ArticleCard({ article }) {
  // Pick the icon that represents the article category, with a neutral fallback.
  const CategoryIcon = categoryIcons[article.category] ?? MdAutoStories;
  // Class names shared by the "Read Article" link and its disabled twin.
  const readClasses = "inline-flex items-center gap-2 text-[11px] font-semibold text-white/85";
  // The round plus icon next to the "Read Article" label.
  const readIcon = (
    <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-white/15 text-white">
      <MdAdd className="size-3.5" />
    </span>
  );

  // Render the shaped card body, then the matching border line on top of it.
  return (
    <article className="group relative h-full drop-shadow-[0_12px_18px_rgba(78,62,23,0.14)] transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      {/* Card body clipped to the flowing outline. */}
      <div
        className="flex h-full min-h-64 overflow-hidden bg-linear-to-br from-[#2a2823] via-[#2b2a26] to-[#3a331e]"
        style={cardMaskStyle}
      >
        {/* Photo panel that touches the left, top and bottom edges of the card. */}
        <div className="relative w-[48%] shrink-0 self-stretch">
          <div
            className="absolute inset-0 overflow-hidden"
            style={photoMaskStyle}
          >
            <SmartImage
              src={article.image}
              alt={article.alt ?? article.title}
              className="absolute inset-0 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          </div>
          {/* Thin light line that follows the flowing edge of the photo. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
          >
            <path
              d={PHOTO_EDGE}
              fill="none"
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>

        {/* Article details: category, title, summary, publishing info and actions. */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-6 pl-2 pr-6">
          {/* The category is shown only when the article has one. */}
          {article.category && (
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/60">
              {article.category}
            </p>
          )}
          <h3 className="text-[13px] font-extrabold leading-snug tracking-tight text-white">
            {article.title}
          </h3>
          <p className="line-clamp-3 text-[11px] leading-relaxed text-white/60">
            {article.excerpt}
          </p>
          {/* Publishing details are shown only when the article provides them. */}
          {article.date && article.readTime && (
            <p className="text-[10px] text-gold">
              {formatDate(article.date)} • {tr(`${article.readTime} min read`)}
            </p>
          )}

          {/* Action link followed by the category, reading time and date badges. */}
          <div className="mt-auto flex flex-col items-start gap-3 pt-2">
            {/* Published articles open their own page; curated articles have no page yet. */}
            {article.slug ? (
              <Link to={buildArticlePath(article.slug)} className={readClasses}>
                {tr("Read Article")}
                {readIcon}
              </Link>
            ) : (
              <button
                type="button"
                disabled
                title={tr("Full articles are coming soon")}
                className={`${readClasses} disabled:cursor-not-allowed`}
              >
                {tr("Read Article")}
                {readIcon}
              </button>
            )}
            {/* Badges for the category, the reading time and the date; each appears only when the data exists. */}
            <div aria-hidden="true" className="flex items-center gap-2">
              {article.category && (
                <span title={article.category} className={badgeClasses}>
                  <CategoryIcon className="size-4" />
                </span>
              )}
              {article.readTime && (
                <span title={tr(`${article.readTime} min read`)} className={badgeClasses}>
                  <MdSchedule className="size-4" />
                </span>
              )}
              {article.date && (
                <span title={formatDate(article.date)} className={badgeClasses}>
                  <MdCalendarMonth className="size-4" />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Thin outline that follows the exact shape of the card and turns gold on hover. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <path
          d={CARD_SHAPE}
          fill="none"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
          className="stroke-white/30 transition-colors duration-300 group-hover:stroke-gold/70"
        />
      </svg>
    </article>
  );
}
