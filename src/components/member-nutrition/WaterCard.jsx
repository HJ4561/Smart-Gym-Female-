// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import Input from "../ui/Input";
import FormAlert from "../ui/FormAlert";
import PanelCard from "../member-shared/PanelCard";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import the hook, texts and helpers.
import { useWaterLog } from "../../hooks/useWaterLog";
import { nutritionText } from "../../data/member/nutrition";
import { formatPrice } from "../../utils/formatPrice";

// Card with the water of the day: consumed against the target, three quick buttons and a custom amount.
export default function WaterCard({ consumedMl, targetMl, onChanged }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    title,
    icon: WaterIcon,
    ofLabel,
    unit,
    quickAmounts,
    quickLabel,
    customLabel,
    customPlaceholder,
    addLabel,
  } = nutritionText.water;
  // Get the form state and the actions of the water log.
  const water = useWaterLog({ onChanged });
  const { register, formState } = water.form;
  // Once a request has answered, its total is the freshest number; until then the summary decides.
  const total = water.amountMl ?? consumedMl;
  const percent =
    targetMl > 0 ? Math.min(100, Math.round((total / targetMl) * 100)) : 0;

  // Render the heading, the meter, the quick buttons and the custom field.
  return (
    <Reveal from="right" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-2 border-t-4 border-gold">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-base font-extrabold leading-tight">{title}</h2>
          </div>
          {/* Consumed against the target; without a target only the consumed amount shows. */}
          <p className="flex items-center gap-1.5 text-sm font-extrabold">
            <span>
              {formatPrice(total)}{" "}
              {targetMl > 0 ? `${ofLabel} ${formatPrice(targetMl)} ` : ""}
              <span className="text-[11px] font-normal text-muted">{unit}</span>
            </span>
            <WaterIcon aria-hidden="true" className="size-5 text-gold" />
          </p>
        </div>
        {targetMl > 0 && <ProgressMeter value={percent} label={title} />}

        {/* Quick amounts. */}
        <div className="grid grid-cols-3 gap-1.5">
          {quickAmounts.map((amount) => (
            <Button
              key={amount}
              type="button"
              variant="soft"
              size="sm"
              disabled={water.adding}
              onClick={() => water.add(amount)}
            >
              {quickLabel(amount)}
            </Button>
          ))}
        </div>

        {/* Custom amount. */}
        <form
          onSubmit={water.onSubmitCustom}
          noValidate
          className="flex items-end gap-2"
        >
          <Input
            id="water-custom"
            label={customLabel}
            rule={{ kind: "integer", maxLength: 4, min: 50, max: 5000 }}
            placeholder={customPlaceholder}
            error={formState.errors.amount?.message}
            className="flex-1"
            {...register("amount")}
          />
          <Button type="submit" size="sm" disabled={water.adding}>
            {addLabel}
          </Button>
        </form>

        <FormAlert
          status={water.errorMessage ? "error" : "idle"}
          message={water.errorMessage}
        />
      </PanelCard>
    </Reveal>
  );
}
