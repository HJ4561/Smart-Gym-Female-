// Import shared pieces.
import Button from '../ui/Button';
// Import the hook, the texts and the helpers.
import { usePaidClassPicker } from '../../hooks/usePaidClassPicker';
import { classesText } from '../../data/member/classes';
import { formatMoney } from '../../utils/formatMoney';
import { formatClassDate, getClassPrice } from '../../utils/buildClassesModel';

// Shared look of the two compact radio choices.
const choiceClass = 'flex cursor-pointer items-start gap-2 rounded-xl bg-alabaster px-2.5 py-2 text-[11px] font-semibold transition-colors has-[:checked]:bg-gold-soft has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60';
// Look of one date box; the native radio is hidden and the checked state is drawn on the box itself.
const dateBoxClass = 'flex cursor-pointer flex-col gap-0.5 rounded-xl bg-alabaster px-2.5 py-2 text-[11px] font-semibold transition-colors hover:bg-gold-soft/60 has-[:checked]:bg-gold-soft has-[:checked]:ring-1 has-[:checked]:ring-gold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold';

// The two ways to join a paid class, whole class or a single session, the dates of a single session as selectable boxes and the button that opens the checkout.
// Nothing is charged here: the button is a link to the payments page, where the member reviews the price first.
export default function PaidClassOptions({ item, spotsText = '' }) {
  // Read the texts of the options.
  const { optionsLabel, wholeOption, sessionOption, dateLabel, noDates, payLabel, payUnavailable, dateSpots } = classesText.paid;
  // Get the choices of this card.
  const picker = usePaidClassPicker(item);
  const wholePrice = getClassPrice(item, 'full');
  const radioName = `join-${item.id}`;

  // Render the choices, the date boxes and the pay button.
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div role="radiogroup" aria-label={optionsLabel} className="flex flex-col gap-1.5">
        {picker.fullAvailable && (
          <label className={choiceClass}>
            <input type="radio" name={radioName} value="full" checked={picker.kind === 'full'} onChange={() => picker.chooseKind('full')} className="mt-0.5 accent-gold" />
            <span>{wholeOption({ price: formatMoney(wholePrice), sessions: item.fullOffer?.sessions ?? null })}</span>
          </label>
        )}
        <label className={choiceClass}>
          <input type="radio" name={radioName} value="session" checked={picker.kind === 'session'} disabled={!picker.sessionAvailable} onChange={() => picker.chooseKind('session')} className="mt-0.5 accent-gold" />
          <span>{sessionOption}</span>
        </label>
      </div>
      {/* The date of the single session: every upcoming date is a box that shows the free spots; without a date the choice is disabled and says why. */}
      {picker.kind === 'session' && (
        <div role="radiogroup" aria-label={dateLabel} className="grid grid-cols-2 gap-1.5">
          {item.dates.map((date) => (
            <label key={date} className={dateBoxClass}>
              <input type="radio" name={`session-date-${item.id}`} value={date} checked={picker.date === date} onChange={() => picker.chooseDate(date)} className="sr-only" />
              <span className="font-extrabold">{formatClassDate(date) || date}</span>
              {/* A plain space keeps the spoken name of the date and its spots apart; the flex layout ignores it visually. */}
              {' '}
              {item.spotsLeft !== null && <span className="text-[10px] font-medium text-muted">{item.isFull ? classesText.card.fullLabel : dateSpots(item.spotsLeft)}</span>}
            </label>
          ))}
        </div>
      )}
      {item.dates.length === 0 && <p className="text-[10px] text-muted">{noDates}</p>}
      {picker.payPath ? (
        <Button to={picker.payPath} size="sm">
          {payLabel(formatMoney(picker.price))}
        </Button>
      ) : (
        <Button type="button" size="sm" disabled aria-disabled="true">
          {payUnavailable}
        </Button>
      )}
      {/* The capacity line of the whole class, so a card that hides its date boxes still shows how full it is. */}
      {picker.kind !== 'session' && spotsText && <p className="border-t border-charcoal/10 pt-2 text-[11px] font-semibold">{spotsText}</p>}
    </div>
  );
}
