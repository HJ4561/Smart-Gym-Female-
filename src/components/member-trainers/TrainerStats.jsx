// Import shared pieces.
import Reveal from "../ui/Reveal";
// Import texts and helpers.
import { trainersText } from "../../data/member/trainers";
import { formatMoney } from "../../utils/formatMoney";

// Four summary tiles of the coach directory: the number of coaches, of those taking new clients, of verified coaches and the lowest session price.
export default function TrainerStats({ trainers }) {
  // Read the texts of the tiles.
  const { coaches, accepting, verified, priceFrom, currency, emptyValue } =
    trainersText.stats;
  // The lowest price among the coaches that take clients and charge for a session.
  const prices = trainers
    .filter((trainer) => trainer.accepting && trainer.rate > 0)
    .map((trainer) => trainer.rate);
  const lowest = prices.length > 0 ? Math.min(...prices) : null;
  // The tiles in the order they are shown.
  const tiles = [
    { id: "coaches", value: trainers.length, label: coaches },
    {
      id: "accepting",
      value: trainers.filter((trainer) => trainer.accepting).length,
      label: accepting,
    },
    {
      id: "verified",
      value: trainers.filter((trainer) => trainer.verified).length,
      label: verified,
    },
    {
      id: "priceFrom",
      value:
        lowest === null ? emptyValue : `${currency} ${formatMoney(lowest)}`,
      label: priceFrom,
    },
  ];

  // Render the tiles in a grid that has two columns on small screens and four on wide ones.
  return (
    <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-2.5">
      {tiles.map((tile, index) => (
        <Reveal
          key={tile.id}
          as="li"
          from="up"
          distance={30}
          duration={0.5}
          delay={index * 0.06}
          className="min-w-0"
        >
          <div className="h-full rounded-xl border-l-[3px] border-gold/60 bg-white p-3 shadow-card">
            <p className="truncate text-lg font-extrabold leading-tight sm:text-xl">
              {tile.value}
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-muted">
              {tile.label}
            </p>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}
