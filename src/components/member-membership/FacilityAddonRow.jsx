// Import shared pieces.
import Button from "../ui/Button";
import SmartImage from "../ui/SmartImage";
import StatusPill from "../member-shared/StatusPill";
// Import texts, constants and helpers.
import { membershipText } from "../../data/member/membership";
import { buildFacilityAddonPath } from "../../constants/routes";
import { describeAddonReason } from "../../utils/buildFacilityAddonModel";
import { formatDate } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatPrice";

// One facility of the add-on card: photo, name, monthly price, the months left on the membership and the add-on price.
// An owned facility shows the pill and its end date, a facility that cannot be bought shows the reason, and the others show the buy button.
export default function FacilityAddonRow({ item }) {
  // Read the texts and the icon of the row.
  const {
    monthlyPrice,
    monthsLeft,
    priceLabel,
    buyLabel,
    buyIcon: BuyIcon,
    buyAriaLabel,
    ownedLabel,
    ownedUntil,
    photoAlt,
  } = membershipText.addons;
  // The reason why the facility cannot be bought; empty for an owned or a buyable facility.
  const reason = describeAddonReason(item);

  // Render the photo, the details and the end of the row.
  return (
    <li className="flex flex-col gap-2.5 rounded-2xl bg-alabaster p-2.5 @md:flex-row @md:items-center">
      <SmartImage
        src={item.imageUrl}
        alt={photoAlt(item.name)}
        className="h-24 w-full shrink-0 rounded-xl @md:size-16"
      />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-xs font-extrabold">{item.name}</h3>
        <p className="text-[11px] font-semibold text-gold-deep">
          {monthlyPrice(formatPrice(item.monthlyPrice))}
        </p>
        <p className="text-[11px] text-muted">
          {monthsLeft(item.monthsRemaining)}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-1.5 @md:items-end">
        {/* An owned facility shows when it ends. */}
        {item.owned && (
          <>
            <StatusPill tone="success">{ownedLabel}</StatusPill>
            {item.expiresOn && (
              <p className="text-[11px] text-muted">
                {ownedUntil(formatDate(item.expiresOn))}
              </p>
            )}
          </>
        )}
        {/* A facility that can be bought shows its price and opens the payment. */}
        {item.canBuy && (
          <>
            <p className="text-[11px] font-bold">
              {priceLabel}: {membershipText.currency}{" "}
              {formatPrice(item.addonPrice)}
            </p>
            <Button
              to={buildFacilityAddonPath(item.id)}
              size="xs"
              aria-label={buyAriaLabel(item.name)}
              icon={<BuyIcon aria-hidden="true" />}
            >
              {buyLabel}
            </Button>
          </>
        )}
        {/* A facility that cannot be bought says why. */}
        {reason && (
          <p className="max-w-48 text-[11px] font-semibold text-muted @md:text-right">
            {reason}
          </p>
        )}
      </div>
    </li>
  );
}
