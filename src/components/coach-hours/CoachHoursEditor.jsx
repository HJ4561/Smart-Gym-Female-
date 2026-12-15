// Import shared pieces.
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import CoachHoursToggles from './CoachHoursToggles';
import CoachDayBlock from './CoachDayBlock';
// Import texts.
import { coachHoursText } from '../../data/coach/hours';

// Editor of the whole week: the two switches, the seven day blocks and the buttons; the save button is disabled until something changed.
export default function CoachHoursEditor({ hours }) {
  // Read the labels of the editor.
  const { editor, ruleNote } = coachHoursText;
  const { draft, saving } = hours;
  // The message above the editor: the check of the week first, then the refusal of the backend.
  const message = hours.weekError || hours.serverError;

  // Render the editor inside one card.
  return (
    <PanelCard as="section" aria-label={editor.label} className="flex flex-col gap-2.5">
      <FormAlert status={message ? 'error' : 'idle'} message={message} />
      <CoachHoursToggles
        accepting={draft.accepting}
        offers1on1={draft.offers1on1}
        disabled={saving}
        onAcceptingChange={hours.setAccepting}
        onOffersChange={hours.setOffers}
      />
      <ul className="flex flex-col gap-1">
        {draft.week.map((day, dayIndex) => (
          <CoachDayBlock
            key={dayIndex}
            dayIndex={dayIndex}
            day={day}
            error={hours.dayErrors[dayIndex]}
            disabled={saving}
            onChangeWindow={hours.changeWindow}
            onRemoveWindow={hours.removeWindow}
            onAddWindow={hours.addWindow}
          />
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" disabled={saving || !hours.dirty} onClick={hours.save}>
          {saving ? editor.saving : editor.save}
        </Button>
        <Button type="button" variant="soft" size="sm" disabled={saving} onClick={hours.copyFirstDayToAll}>
          {editor.applyToAll}
        </Button>
      </div>
      <p className="text-[11px] text-muted">{ruleNote}</p>
    </PanelCard>
  );
}
