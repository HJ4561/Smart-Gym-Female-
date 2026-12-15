// Import React state.
import { useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
import PassQr from "./PassQr";
import PassDeskDialog from "./PassDeskDialog";
// Import hooks, texts, helpers and constants.
import { usePassToken } from "../../hooks/usePassToken";
import { useSecondsLeft } from "../../hooks/useSecondsLeft";
import { profileText } from "../../data/member/profile";
import { formatDate } from "../../utils/formatDate";
import { ROUTES } from "../../constants/routes";

// Card with the digital membership pass: a dark card with the holder, a signed QR code that renews itself with a live countdown,
// the time left of the membership, the full-screen view for the front desk and the wallet buttons.
export default function DigitalPassCard({
  holder,
  planLabel,
  pass,
  membershipLeft = null,
}) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    activeLabel,
    title,
    description,
    brand,
    logoIcon: LogoIcon,
    holderLabel,
    idPrefix,
    expiryPrefix,
    nfcIcon: NfcIcon,
    nfcLabel,
    qrLabel,
    refreshNote,
    inactiveLabel,
    inactiveMessage,
    noMembershipMessage,
    errorMessage,
    retryLabel,
    retryIcon: RetryIcon,
    plansLabel,
    chooseLabel,
    appleLabel,
    appleIcon: AppleIcon,
    googleLabel,
    googleIcon: GoogleIcon,
    walletNotice,
    refreshesIn,
    refreshingLabel,
    timeLeftSuffix,
    expiredLabel,
    deskLabel,
    deskIcon: DeskIcon,
  } = profileText.pass;
  // The time-left formatter of the summary card is shared, so both cards write it the same way.
  const { formatTimeLeft } = profileText.summary;
  // Whether the wallet notice is visible and whether the full-screen view is open.
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [deskOpen, setDeskOpen] = useState(false);
  // The signed token is requested only for a member who has a membership.
  const { status, token, valid, passId, refreshAt, refreshMs, retry } =
    usePassToken({
      enabled: Boolean(pass),
    });

  // Work out which situation the card is in.
  const hasNoMembership = !pass || status === "no-membership";
  const isLoading = !hasNoMembership && status === "loading";
  const isReady = !hasNoMembership && status === "ready";
  const showsQr = isReady && valid && Boolean(token);
  const isNotValid = isReady && !valid;
  const hasFailed =
    !hasNoMembership && (status === "expired" || status === "error");
  // The id printed on the card comes from the token answer, with the membership as the fallback.
  const printedId = passId || pass?.passId || "";
  // Seconds until the next code, counted only while a code is shown.
  const secondsLeft = useSecondsLeft(refreshAt, showsQr);
  // Share of the refresh period that is left, which drives the thin progress line under the countdown.
  const refreshShare =
    secondsLeft !== null && refreshMs > 0
      ? Math.min(1, (secondsLeft * 1000) / refreshMs)
      : 0;
  // Line with the time left of the membership.
  const timeLeftText = !membershipLeft
    ? ""
    : membershipLeft.expired
      ? expiredLabel
      : `${formatTimeLeft(membershipLeft.months, membershipLeft.days)} ${timeLeftSuffix}`;

  // Render the heading, the pass and the wallet buttons.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard
        id="digital-pass"
        tinted
        className="flex h-full scroll-mt-20 flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
          </p>
          {showsQr && (
            <StatusPill tone="success">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-500"
              />
              {activeLabel}
            </StatusPill>
          )}
          {isNotValid && (
            <StatusPill tone="warning">{inactiveLabel}</StatusPill>
          )}
        </div>
        <div className="-mt-1.5">
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">
            {title}
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
            {description}
          </p>
        </div>

        {/* Dark membership card. */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-charcoal to-charcoal/85 p-4 text-white">
          <span
            aria-hidden="true"
            className="absolute -right-8 -top-8 size-28 rounded-full bg-gold/10"
          />
          <div className="relative flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider">
              <span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-md bg-gold text-xs text-charcoal"
              >
                <LogoIcon />
              </span>
              {brand}
            </p>
            {planLabel && (
              <StatusPill tone="neutral" className="bg-gold">
                {planLabel}
              </StatusPill>
            )}
          </div>
          <div className="relative mt-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[9px] font-bold uppercase tracking-wider text-white/60">
                {holderLabel}
              </p>
              <p className="truncate text-lg font-extrabold leading-tight">
                {holder}
              </p>
              {(printedId || pass?.expiryDate) && (
                <p className="mt-1 text-[10px] text-white/70">
                  {printedId && `${idPrefix} ${printedId}`}
                  {printedId && pass?.expiryDate && " · "}
                  {pass?.expiryDate &&
                    `${expiryPrefix} ${formatDate(pass.expiryDate)}`}
                </p>
              )}
              {timeLeftText && (
                <p className="mt-1 text-[10px] font-bold text-gold">
                  {timeLeftText}
                </p>
              )}
              {pass?.nfc && (
                <p className="mt-2 flex items-center gap-1 text-[10px] text-white/70">
                  <NfcIcon aria-hidden="true" className="size-3.5" />
                  {nfcLabel}
                </p>
              )}
            </div>
            {showsQr && (
              <PassQr
                value={token}
                label={qrLabel}
                className="size-20 shrink-0 rounded-lg sm:size-24"
              />
            )}
            {isLoading && (
              <span className="grid size-20 shrink-0 place-items-center rounded-lg bg-white/10 sm:size-24">
                <Spinner className="size-5 text-gold" />
              </span>
            )}
          </div>
          {/* Live countdown to the next code with a thin progress line. */}
          {secondsLeft !== null && (
            <div className="relative mt-3">
              <p className="text-[10px] font-semibold tabular-nums text-white/70">
                {secondsLeft > 0 ? refreshesIn(secondsLeft) : refreshingLabel}
              </p>
              <span
                aria-hidden="true"
                className="mt-1 block h-0.5 overflow-hidden rounded-full bg-white/10"
              >
                <span
                  className="block h-full rounded-full bg-gold transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
                  style={{ width: `${refreshShare * 100}%` }}
                />
              </span>
            </div>
          )}
        </div>

        {/* Explanation under the card when there is no code to show, or the refresh note when there is one. */}
        {showsQr && (
          <p className="text-[10px] leading-snug text-muted">{refreshNote}</p>
        )}
        {hasNoMembership && (
          <div className="flex flex-col items-start gap-2 rounded-xl bg-white p-2.5">
            <p className="text-[10px] leading-snug text-muted">
              {noMembershipMessage}
            </p>
            <Button to={ROUTES.MEMBERSHIP} variant="dark" size="xs">
              {chooseLabel}
            </Button>
          </div>
        )}
        {isNotValid && (
          <div className="flex flex-col items-start gap-2 rounded-xl bg-white p-2.5">
            <p className="text-[10px] leading-snug text-muted">
              {inactiveMessage}
            </p>
            <Button to={ROUTES.MEMBERSHIP} variant="dark" size="xs">
              {plansLabel}
            </Button>
          </div>
        )}
        {hasFailed && (
          <div className="flex flex-col items-start gap-2 rounded-xl bg-white p-2.5">
            <p role="alert" className="text-[10px] leading-snug text-muted">
              {errorMessage}
            </p>
            <Button
              type="button"
              variant="dark"
              size="xs"
              onClick={retry}
              icon={<RetryIcon aria-hidden="true" />}
            >
              {retryLabel}
            </Button>
          </div>
        )}

        {/* Full-screen code for the front desk, offered only while a code is shown, and the wallet buttons. */}
        <div className="mt-auto flex flex-col gap-2">
          {showsQr && (
            <Button
              type="button"
              size="sm"
              className="w-full"
              onClick={() => setDeskOpen(true)}
              icon={<DeskIcon aria-hidden="true" />}
            >
              {deskLabel}
            </Button>
          )}
          <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
            <Button
              type="button"
              variant="dark"
              size="xs"
              onClick={() => setNoticeOpen(true)}
              icon={<AppleIcon aria-hidden="true" />}
            >
              {appleLabel}
            </Button>
            <Button
              type="button"
              variant="light"
              size="xs"
              onClick={() => setNoticeOpen(true)}
              icon={<GoogleIcon aria-hidden="true" />}
            >
              {googleLabel}
            </Button>
          </div>
          {noticeOpen && (
            <p
              role="status"
              className="rounded-xl bg-white p-2.5 text-[10px] leading-snug text-muted"
            >
              {walletNotice}
            </p>
          )}
        </div>
      </PanelCard>
      {/* The dialog closes by itself when the code is no longer available. */}
      {deskOpen && showsQr && (
        <PassDeskDialog
          holder={holder}
          passId={printedId}
          token={token}
          secondsLeft={secondsLeft}
          onClose={() => setDeskOpen(false)}
        />
      )}
    </Reveal>
  );
}
