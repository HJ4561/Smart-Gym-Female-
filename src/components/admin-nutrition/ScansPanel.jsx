// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import InitialsBadge from '../admin-shared/InitialsBadge';
import MemberPicker from './MemberPicker';
import ScanForm from './ScanForm';
import ScanRow from './ScanRow';
// Import texts.
import { adminNutritionText } from '../../data/admin/nutrition';

// Content of the InBody tab: the member picker until a member is chosen, then the chosen member, the record button, the scan form and the history.
export default function ScansPanel({ body }) {
  // Read the texts of the tab.
  const { picker, scans } = adminNutritionText.inbody;
  const { recordIcon: RecordIcon } = scans;

  // Render only the picker while nobody is chosen.
  if (!body.member) {
    return (
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <FormAlert status={body.notice.status} message={body.notice.message} />
        <MemberPicker body={body} />
      </div>
    );
  }

  // Render the chosen member, the form and the history.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label={picker.selectedLabel} className="flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-2 pr-3 shadow-card">
          <InitialsBadge name={body.member.name} className="size-7 text-[10px]" />
          <span className="min-w-0 text-[10.5px]">
            <span className="block font-bold">{body.member.name}</span>
            {body.member.email && <span className="block break-all text-muted">{body.member.email}</span>}
          </span>
          <button type="button" onClick={body.changeMember} className="rounded-full bg-alabaster px-2.5 py-1 text-[10px] font-semibold transition-colors hover:bg-gold-soft">
            {picker.changeLabel}
          </button>
        </div>
        <Button type="button" size="sm" onClick={body.openForm} disabled={body.formOpen} icon={<RecordIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {scans.recordLabel}
        </Button>
      </div>
      <FormAlert status={body.notice.status} message={body.notice.message} />
      {body.formOpen && <ScanForm busy={body.formBusy} error={body.formError} fieldErrors={body.formFieldErrors} onSubmit={body.saveScan} onCancel={body.closeForm} />}
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard className="flex flex-col gap-3">
          <AsyncState loading={body.scansLoading} error={body.scansError} onRetry={body.reloadScans} loadingLabel={scans.loadingLabel} errorMessage={scans.errorMessage}>
            <div aria-live="polite">
              {body.scans.length === 0 ? (
                <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{scans.empty}</p>
              ) : (
                <>
                  {/* Table layout for tablets and desktops. */}
                  <div className="hidden md:block">
                    <table className="w-full text-left">
                      <caption className="sr-only">{scans.caption}</caption>
                      <AdminTableHead columns={scans.columns} />
                      <tbody>
                        {body.scans.map((scan) => (
                          <ScanRow key={scan.id} scan={scan} variant="row" />
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Card layout for phones. */}
                  <ul className="flex flex-col gap-1.5 md:hidden">
                    {body.scans.map((scan) => (
                      <ScanRow key={scan.id} scan={scan} variant="card" />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </AsyncState>
        </PanelCard>
      </Reveal>
    </div>
  );
}
