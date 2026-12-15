// Import React helpers and the router hook.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// Import shared pieces.
import Button from '../ui/Button';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import texts, the pass prefix and the route builder.
import { deskTodayText } from '../../data/desk/today';
import { PASS_PREFIX } from '../../data/admin/memberLookup';
import { buildDeskGatePath } from '../../constants/routes';

// Search field of the home page: an Iqama number or a scanned pass typed here opens the entrance with that member already looked up.
export default function DeskLookupBar() {
  // Read the texts and the icons of the bar.
  const { title, inputLabel, placeholder, inputIcon: InputIcon, submitLabel, submitIcon: SubmitIcon, emptyError } = deskTodayText.lookup;
  // Typed text and the message of a failed check.
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Open the entrance with the typed value; a text that starts with the pass prefix is a pass, everything else is an Iqama number.
  const submit = (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) {
      setMessage(emptyError);
      return;
    }
    navigate(value.startsWith(PASS_PREFIX) ? buildDeskGatePath({ pass: value }) : buildDeskGatePath({ iqama: value }));
  };

  // Render the field with its button and the message.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">{title}</h2>
        <form onSubmit={submit} noValidate role="search" aria-label={title} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <InputIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gold-dark" />
            <input
              aria-label={inputLabel}
              aria-invalid={Boolean(message)}
              autoComplete="off"
              maxLength={100}
              placeholder={placeholder}
              value={text}
              onChange={(event) => {
                setMessage('');
                setText(event.target.value);
              }}
              className="h-10 w-full rounded-full border border-charcoal/15 bg-cream pl-9 pr-3 text-sm font-semibold placeholder:text-xs placeholder:font-normal placeholder:text-muted/60 hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30"
            />
          </div>
          <Button type="submit" icon={<SubmitIcon aria-hidden="true" className="size-4" />} className="h-10 uppercase tracking-wide">
            {submitLabel}
          </Button>
        </form>
        {message && (
          <p role="alert" className="text-[11px] font-medium text-red-600">
            {message}
          </p>
        )}
      </PanelCard>
    </Reveal>
  );
}
