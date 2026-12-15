// Import the icons used on the review.
import { MdFormatQuote, MdTrendingUp, MdVerified } from "react-icons/md";
// Import shared pieces.
import Rating from "../ui/Rating";
import SmartImage from "../ui/SmartImage";
import { t as tr } from '../../i18n/translate';

// Review of the active member: result badge, rating, quote and a verified author line with a small portrait.
export default function TestimonialCard({
  // Story content (result, quote, name, meta line and portrait).
  item,
}) {
  // Render the review as a figure so the quote and its author stay linked for assistive technology; from md upward it sits beside the large portrait, vertically centred in the space above the row of small portraits.
  return (
    <figure className="relative col-span-5 row-start-2 mt-3 flex min-w-0 animate-story-in flex-col gap-2 text-left motion-reduce:animate-none md:col-start-2 md:col-end-7 md:row-start-1 md:row-end-2 md:mt-0 md:self-center">
      {/* Large decorative quote mark in the corner. */}
      <MdFormatQuote
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 size-10 text-gold/25 lg:size-12"
      />

      {/* Headline result of the member and the star rating. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-0.5 text-[11px] font-bold text-charcoal">
          <MdTrendingUp
            aria-hidden="true"
            className="size-3.5 text-gold-deep"
          />
          {item.result}
        </span>
        {/* Stars only for a real member review; the curated stories carry no score. */}
        {item.rating ? <Rating value={item.rating} /> : null}
      </div>

      <blockquote className="relative">
        <p className="text-xs font-medium leading-relaxed text-charcoal/80 lg:text-[13px]">
          “{item.quote}”
        </p>
      </blockquote>

      {/* Author line separated from the quote by a thin divider. */}
      <figcaption className="flex items-center gap-2.5 border-t border-charcoal/10 pt-2">
        <span className="size-9 shrink-0 overflow-hidden rounded-full bg-gold-soft ring-2 ring-gold ring-offset-2 ring-offset-alabaster">
          <SmartImage
            src={item.image}
            alt=""
            width={80}
            height={80}
            className="object-top"
          />
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-1 text-[13px] font-bold">
            {item.name}
            <MdVerified
              role="img"
              aria-label={tr("Verified member")}
              className="size-3.5 shrink-0 text-gold"
            />
          </span>
          <span className="block text-[11px] text-muted">{item.meta}</span>
        </span>
      </figcaption>
    </figure>
  );
}
