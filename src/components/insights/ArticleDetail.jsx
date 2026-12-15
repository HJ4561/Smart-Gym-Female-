// Import icons.
import { MdArrowBack } from "react-icons/md";
// Import router link and shared pieces.
import { Link } from "react-router-dom";
import Container from "../ui/Container";
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
// Import constants, data and helpers.
import { ROUTES } from "../../constants/routes";
import { articleDetail } from "../../data/insights";
import { formatDate } from "../../utils/formatDate";
import { cn } from "../../utils/cn";

// Reading layout of one article: back link, category, headline, introduction, details line, cover image and body text.
// Every text coming from the backend is rendered as plain text and never interpreted as markup.
export default function ArticleDetail({ article }) {
  // Collect the parts of the details line; parts the article does not provide are simply left out.
  const metaParts = [
    // Publishing day written in the short readable format.
    article.date ? formatDate(article.date) : null,
    // Reading time followed by its unit.
    article.readTime ? `${article.readTime} ${articleDetail.readTimeUnit}` : null,
    // Name of the author.
    article.author || null,
  ].filter(Boolean);
  // Render the back link, the headline, the introduction and the optional details.
  return (
    <section data-guide="article" aria-labelledby="article-title" className="py-8 md:py-10">
      <Container className="max-w-3xl">
        <Reveal from="left">
          <Link
            to={ROUTES.INSIGHTS}
            className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
          >
            <MdArrowBack aria-hidden="true" />
            {articleDetail.backLabel}
          </Link>
        </Reveal>
        {/* The category label appears above the headline only when the article has a category. */}
        {article.category && (
          <Reveal
            as="p"
            from="up"
            delay={0.05}
            className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-gold-dark"
          >
            {article.category}
          </Reveal>
        )}
        <Reveal
          as="h1"
          from="up"
          delay={0.1}
          id="article-title"
          className={cn(
            "text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl",
            article.category ? "mt-1.5" : "mt-3",
          )}
        >
          {article.title}
        </Reveal>
        {article.excerpt && (
          <Reveal as="p" from="up" delay={0.2} className="mt-3 text-sm leading-relaxed text-muted">
            {article.excerpt}
          </Reveal>
        )}
        {/* One line with the date, the reading time and the author, separated by bullets. */}
        {metaParts.length > 0 && (
          <Reveal as="p" from="up" delay={0.25} className="mt-3 text-[11px] font-semibold text-gold-dark">
            {metaParts.map((part, index) => (
              <span key={`${index}-${part}`}>
                {/* The bullet is decorative, so screen readers skip it; real spaces around it keep the words apart. */}
                {index > 0 && (
                  <>
                    {" "}
                    <span aria-hidden="true">{articleDetail.metaSeparator}</span>{" "}
                  </>
                )}
                {part}
              </span>
            ))}
          </Reveal>
        )}
        {/* The cover image fills the container width in a 16:9 frame and is shown only when the article has one. */}
        {article.image && (
          <Reveal from="up" delay={0.3} className="mt-5">
            <div className="aspect-video w-full overflow-hidden rounded-2xl">
              <SmartImage src={article.image} alt={article.alt} width={1280} height={720} />
            </div>
          </Reveal>
        )}
        {/* Body text: one paragraph per block of text, shown only when the article has a body. */}
        {article.body?.length > 0 && (
          <Reveal from="up" delay={0.35} className="mt-5 flex flex-col gap-3">
            {article.body.map((paragraph, index) => (
              <p key={index} className="text-sm leading-relaxed text-charcoal/80">
                {paragraph}
              </p>
            ))}
          </Reveal>
        )}
      </Container>
    </section>
  );
}
