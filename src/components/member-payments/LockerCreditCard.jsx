// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import Input from "../ui/Input";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import the hook, texts, helpers and the class merging function.
import { useLockerTopUp } from "../../hooks/useLockerTopUp";
import { paymentsText } from "../../data/member/payments";
import { formatPrice } from "../../utils/formatPrice";
import { cn } from "../../utils/cn";

// Card with the locker credit balance, its allocation meter and the top-up controls; the top-up itself is paid in the checkout panel.
// While enabled is false the card shows the balance with a "Coming soon" label and every top-up control is disabled.
export default function LockerCreditCard({ balance, cap, percent, onStart, enabled = false }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    eyebrowIcon: EyebrowIcon,
    liveLabel,
    comingSoonLabel,
    comingSoonNote,
    comingSoonButton,
    description,
    allocationLabel,
    allocationSuffix,
    capSuffix,
    topUpLabel,
    topUpIcon: TopUpIcon,
    presetsLabel,
    customLabel,
    customPlaceholder,
    fullText,
  } = paymentsText.credit;
  const { currency } = paymentsText;
  // Get the top-up state and actions.
  const topUp = useLockerTopUp({ balance, cap, onStart, enabled });
  const { register, formState } = topUp.form;
  // Share of the cap that is used, rounded for display.
  const shown = Math.round(percent);
  // While locker credit is closed all quick amounts are shown, disabled, so the card keeps its layout.
  const presets = enabled ? topUp.presets : paymentsText.credit.presets;

  // Render the balance, the meter and the top-up controls.
  return (
    <Reveal from="left" distance={50} duration={0.7} delay={0.1}>
      <PanelCard
        id="locker-credit"
        className="flex scroll-mt-20 flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            <EyebrowIcon aria-hidden="true" className="size-3.5" />
            {eyebrow}
          </p>
          {enabled ? (
            <StatusPill tone="success">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-500"
              />
              {liveLabel}
            </StatusPill>
          ) : (
            <StatusPill tone="neutral">{comingSoonLabel}</StatusPill>
          )}
        </div>
        <p className="text-2xl font-extrabold leading-none sm:text-3xl">
          {currency} {formatPrice(balance)}
        </p>
        <p className="text-[11px] leading-relaxed text-muted">
          {enabled ? description : comingSoonNote}
        </p>
        <div className="flex flex-col gap-1">
          <p className="flex items-center justify-between gap-2 text-[10px] text-muted">
            <span>{allocationLabel}</span>
            <span className="font-bold text-charcoal">
              {shown}% {allocationSuffix} {currency} {formatPrice(cap)}{" "}
              {capSuffix}
            </span>
          </p>
          <ProgressMeter value={percent} label={allocationLabel} />
        </div>

        {/* A full locker cannot take more credit, so only the explanation and the disabled button show. */}
        {enabled && topUp.full && (
          <p className="rounded-xl bg-alabaster p-2.5 text-[11px] font-semibold text-muted">
            {fullText}
          </p>
        )}

        {/* Quick amounts; the selected one is the amount the button tops up. */}
        {presets.length > 0 && (
          <div
            role="group"
            aria-label={presetsLabel}
            className="grid grid-cols-4 gap-1.5"
          >
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={!enabled}
                aria-disabled={enabled ? undefined : true}
                aria-pressed={enabled && topUp.selected === preset}
                onClick={() => topUp.selectPreset(preset)}
                className={cn(
                  "rounded-xl px-1 py-1.5 text-center text-[10px] font-bold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                  enabled && topUp.selected === preset
                    ? "bg-gold text-charcoal"
                    : enabled
                      ? "bg-alabaster hover:bg-gold-soft"
                      : "bg-alabaster",
                )}
              >
                {formatPrice(preset)}
              </button>
            ))}
          </div>
        )}

        {/* Custom amount and the top-up button share one form, so pressing Enter works as well. */}
        <form
          onSubmit={topUp.onSubmitCustom}
          noValidate
          className="flex flex-col gap-2"
        >
          {(!enabled || !topUp.full) && (
            <Input
              id="topup-custom"
              label={customLabel}
              rule={{ kind: "integer", maxLength: 5, min: 1 }}
              autoComplete="off"
              disabled={!enabled}
              aria-disabled={enabled ? undefined : true}
              placeholder={customPlaceholder}
              error={formState.errors.amount?.message}
              {...register("amount")}
            />
          )}
          <Button
            type="submit"
            disabled={!enabled || topUp.full || topUp.amount === null}
            aria-disabled={!enabled || topUp.full || topUp.amount === null ? true : undefined}
            icon={<TopUpIcon aria-hidden="true" />}
            className="w-full"
          >
            {!enabled
              ? comingSoonButton
              : topUp.amount === null
                ? topUpLabel
                : `${topUpLabel} ${currency} ${formatPrice(topUp.amount)}`}
          </Button>
        </form>
      </PanelCard>
    </Reveal>
  );
}
