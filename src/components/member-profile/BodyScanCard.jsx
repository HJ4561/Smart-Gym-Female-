// Import React helpers.
import { useMemo, useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import FilterChip from "../ui/FilterChip";
import PanelCard from "../member-shared/PanelCard";
import BodyFigure from "./BodyFigure";
// Import texts and helpers.
import { profileText } from "../../data/member/profile";
import { formatDate } from "../../utils/formatDate";
import { formatKg } from "../../utils/formatKg";
import { cn } from "../../utils/cn";

// Tell whether a report address may be opened: only secure web addresses are linked.
const isSecureAddress = (address) => /^https:\/\//i.test(address ?? "");

// Build the labelled nodes of the silhouette for one view; a node appears only when the scan holds its value.
// The front view marks the lean and fat mass, the posterior view marks the body fat percentage and the scan date.
function buildNodes(scan, view, callouts) {
  if (!scan) return [];
  const nodes = [];
  if (view === "front") {
    if (scan.leanMassKg > 0)
      nodes.push({
        id: "lean",
        x: 164,
        y: 96,
        side: "right",
        label: callouts.lean(formatKg(scan.leanMassKg)),
      });
    if (scan.fatMassKg > 0)
      nodes.push({
        id: "fat",
        x: 107,
        y: 200,
        side: "left",
        label: callouts.fat(formatKg(scan.fatMassKg)),
      });
  } else {
    if (scan.bodyFatPercent > 0)
      nodes.push({
        id: "body-fat",
        x: 164,
        y: 96,
        side: "right",
        label: callouts.bodyFat(formatKg(scan.bodyFatPercent)),
      });
    if (scan.date)
      nodes.push({
        id: "scanned",
        x: 107,
        y: 200,
        side: "left",
        label: callouts.scanned(formatDate(scan.date)),
      });
  }
  return nodes;
}

// Card with the latest body scan: the silhouette with its front and posterior views, the two masses and the values measured by the staff.
export default function BodyScanCard({ scan }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    icon: Icon,
    title,
    description,
    silhouetteLabel,
    silhouetteBackLabel,
    viewLabel,
    views,
    callouts,
    leanTissueLabel,
    adiposeLabel,
    scannedIcon: ScannedIcon,
    scannedPrefix,
    fatMassLabel,
    visceralLabel,
    notesLabel,
    reportLabel,
    reportIcon: ReportIcon,
    unit,
    emptyValue,
    emptyMessage,
  } = profileText.scan;
  // Track the chosen view of the silhouette.
  const [view, setView] = useState("front");
  // Nodes of the chosen view; they are rebuilt only when the scan or the view changes.
  const nodes = useMemo(
    () => buildNodes(scan, view, callouts),
    [scan, view, callouts],
  );
  // A measurement that the backend did not record is shown as a dash instead of zero.
  const readKg = (value) =>
    value > 0 ? `${formatKg(value)} ${unit}` : emptyValue;

  // One of the two masses under the silhouette: a coloured dot, the value and its label.
  const renderMass = (value, label, dotClass) => (
    <div className="flex items-center gap-2.5 rounded-xl bg-alabaster px-3 py-2">
      <span
        aria-hidden="true"
        className={cn("size-2.5 shrink-0 rounded-full", dotClass)}
      />
      <div className="min-w-0 leading-tight">
        <p className="text-base font-extrabold">
          {value > 0 ? (
            <>
              <span>{formatKg(value)}</span>{" "}
              <span className="text-[10px] font-semibold text-muted">
                {unit}
              </span>
            </>
          ) : (
            emptyValue
          )}
        </p>
        <p className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-muted">
          {label}
        </p>
      </div>
    </div>
  );

  // Render the heading, the view switch, the silhouette, the two masses and the scan details.
  return (
    <Reveal from="left" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
          </p>
          <Icon aria-hidden="true" className="size-4 text-gold-dark" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">
            {title}
          </h2>
          {/* The view switch is offered only when there is a scan to show. */}
          {scan && (
            <div role="group" aria-label={viewLabel} className="flex gap-1">
              {Object.entries(views).map(([id, text]) => (
                <FilterChip
                  key={id}
                  active={view === id}
                  onClick={() => setView(id)}
                  className="px-2.5 py-1 text-[10px]"
                >
                  {text}
                </FilterChip>
              ))}
            </div>
          )}
        </div>
        <p className="text-[11px] leading-relaxed text-muted">{description}</p>

        {scan ? (
          <>
            <div className="rounded-3xl bg-alabaster/70 p-2">
              <BodyFigure
                nodes={nodes}
                view={view}
                label={view === "front" ? silhouetteLabel : silhouetteBackLabel}
              />
            </div>
            <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
              {renderMass(scan.leanMassKg, leanTissueLabel, "bg-gold")}
              {renderMass(scan.fatMassKg, adiposeLabel, "bg-charcoal")}
            </div>
            <dl className="mt-auto flex flex-col gap-1.5 rounded-xl bg-alabaster p-2.5 text-[10px] text-muted">
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5">
                  <ScannedIcon
                    aria-hidden="true"
                    className="size-3.5 text-gold-dark"
                  />
                  {scannedPrefix}
                </dt>
                <dd className="font-bold text-charcoal">
                  {formatDate(scan.date)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>{fatMassLabel}</dt>
                <dd className="font-bold text-charcoal">
                  {readKg(scan.fatMassKg)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt>{visceralLabel}</dt>
                <dd className="font-bold text-charcoal">
                  {readKg(scan.visceralFatKg)}
                </dd>
              </div>
              {scan.notes && (
                <div className="flex flex-col gap-0.5">
                  <dt>{notesLabel}</dt>
                  <dd className="break-words font-semibold leading-snug text-charcoal">
                    {scan.notes}
                  </dd>
                </div>
              )}
              {isSecureAddress(scan.reportUrl) && (
                <div>
                  <a
                    href={scan.reportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-gold-deep hover:underline"
                  >
                    {reportLabel}
                    <ReportIcon aria-hidden="true" className="size-3.5" />
                  </a>
                </div>
              )}
            </dl>
          </>
        ) : (
          <p className="grid flex-1 place-items-center rounded-3xl bg-alabaster/70 p-4 text-center text-[11px] leading-relaxed text-muted">
            {emptyMessage}
          </p>
        )}
      </PanelCard>
    </Reveal>
  );
}
