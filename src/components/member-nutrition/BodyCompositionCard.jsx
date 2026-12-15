// Import shared pieces.
import Reveal from "../ui/Reveal";
import AsyncState from "../ui/AsyncState";
import PanelCard from "../member-shared/PanelCard";
// Import texts and helpers.
import { nutritionText } from "../../data/member/nutrition";
import { formatDate } from "../../utils/formatDate";
import { formatKg } from "../../utils/formatKg";

// Card with the latest body composition scan: the scan date and the body fat, lean mass and visceral fat values.
export default function BodyCompositionCard({ scan, loading, error, onRetry }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    icon: Icon,
    scannedPrefix,
    stats,
    emptyValue,
    emptyMessage,
    loadingLabel,
    errorMessage,
  } = nutritionText.bodyComposition;

  // Render the loading and error states of the request, or the card itself.
  return (
    <AsyncState
      loading={loading}
      error={error}
      onRetry={onRetry}
      loadingLabel={loadingLabel}
      errorMessage={errorMessage}
    >
      <Reveal from="right" distance={50} duration={0.7}>
        <PanelCard className="flex flex-col gap-2 border-t-4 border-gold">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                {eyebrow}
              </p>
              <h2 className="text-base font-extrabold leading-tight">
                {title}
              </h2>
            </div>
            <Icon aria-hidden="true" className="size-5 shrink-0 text-gold" />
          </div>

          {scan ? (
            <>
              {/* Date of the scan; a scan without a readable date shows no date line. */}
              {scan.date && (
                <p className="text-[11px] text-muted">
                  {scannedPrefix}{" "}
                  <span className="font-bold text-charcoal">
                    {formatDate(scan.date)}
                  </span>
                </p>
              )}
              {/* One tile per measurement; a value the backend did not record shows a dash instead of zero. */}
              <dl className="grid grid-cols-3 gap-1.5">
                {stats.map((stat) => {
                  const value = scan[stat.id];
                  return (
                    <div
                      key={stat.id}
                      className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-alabaster px-2.5 py-1.5"
                    >
                      <dt className="truncate text-[9px] font-bold uppercase tracking-wider text-muted">
                        {stat.label}
                      </dt>
                      <dd className="text-sm font-extrabold leading-tight">
                        {value > 0 ? (
                          <>
                            {formatKg(value)}
                            <span className="text-[10px] font-semibold text-muted">
                              {stat.unit}
                            </span>
                          </>
                        ) : (
                          emptyValue
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </>
          ) : (
            <p className="rounded-xl bg-alabaster p-3 text-center text-[11px] leading-relaxed text-muted">
              {emptyMessage}
            </p>
          )}
        </PanelCard>
      </Reveal>
    </AsyncState>
  );
}
