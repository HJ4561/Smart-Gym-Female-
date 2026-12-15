// Import React helpers.
import { useMemo, useState } from 'react';
// Import the address builder of the payments page and the price reader of a class.
import { buildCheckoutPath } from '../constants/routes';
import { getClassPrice } from '../utils/buildClassesModel';

// Own the choices of the member on the card of one paid class: the whole class or a single session, the date of the session and the pay link.
// The whole class is chosen first when it is offered, otherwise one session; choosing one session selects its first available date.
// payPath stays empty until a valid choice exists, so a pay link is never built from half a choice.
export function usePaidClassPicker(item) {
  // The whole class can be paid only when the timetable carries a price for it.
  const fullAvailable = getClassPrice(item, 'full') !== null;
  // A single session needs a price and at least one date.
  const sessionAvailable = getClassPrice(item, 'session') !== null && item.dates.length > 0;
  // Choice and date typed by the member; an empty text means that nothing was chosen yet.
  const [chosenKind, setChosenKind] = useState('');
  const [chosenDate, setChosenDate] = useState('');

  // The chosen kind when it is still possible, otherwise the first possible one.
  const kind = chosenKind === 'full' && fullAvailable ? 'full' : chosenKind === 'session' && sessionAvailable ? 'session' : fullAvailable ? 'full' : sessionAvailable ? 'session' : '';
  // The chosen date when it is still offered, otherwise the first offered date.
  const date = item.dates.includes(chosenDate) ? chosenDate : (item.dates[0] ?? '');
  // The price of the current choice, or null when there is none.
  const price = kind === '' ? null : getClassPrice(item, kind);

  // The pay link of the current choice.
  const payPath = useMemo(() => {
    if (kind === 'full') return buildCheckoutPath({ purpose: 'class_pass', id: item.id, kind: 'full' });
    if (kind === 'session' && date !== '') return buildCheckoutPath({ purpose: 'class_pass', id: item.id, kind: 'session', date });
    return '';
  }, [kind, date, item.id]);

  // Expose the state and the actions.
  return { kind, date, price, payPath, fullAvailable, sessionAvailable, chooseKind: setChosenKind, chooseDate: setChosenDate };
}
