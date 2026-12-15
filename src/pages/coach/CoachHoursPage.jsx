// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the hours editor.
import CoachHoursEditor from '../../components/coach-hours/CoachHoursEditor';
// Import the hook, texts and helpers.
import { useCoachHours } from '../../hooks/useCoachHours';
import { coachHoursText } from '../../data/coach/hours';
import { formatMoney } from '../../utils/formatMoney';
import { t as tr } from '../../i18n/translate';

// My Hours: the coach sets the weekly hours in which members can book and the two booking switches; the price of a session is set by the gym and is only shown.
export default function CoachHoursPage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage, priceNote, currency, editor } = coachHoursText;
  // Get the state and the actions of the hours.
  const hours = useCoachHours();
  // The price note is shown only when the gym has set a rate.
  const rate = hours.trainer?.hourlyRate;
  const price = typeof rate === 'number' ? `${currency} ${formatMoney(rate)}` : '';

  // Render the header with the save button, then the note and the editor once the hours are loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("My Hours")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-hours-title">
        <Button type="button" size="sm" disabled={!hours.draft || hours.saving || !hours.dirty} onClick={hours.save}>
          {hours.saving ? editor.saving : editor.save}
        </Button>
      </MemberPageHeader>
      <AsyncState loading={hours.loading} error={hours.error} onRetry={hours.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {hours.draft && (
          <>
            <FormAlert status={hours.notice.status} message={hours.notice.message} />
            {price && <p className="text-[11px] text-muted sm:text-xs">{priceNote(price)}</p>}
            <CoachHoursEditor hours={hours} />
          </>
        )}
      </AsyncState>
    </div>
  );
}
