// Import shared pieces.
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
// Import the steps.
import ZatcaGoLiveStep from './ZatcaGoLiveStep';
import ZatcaStepChoose from './ZatcaStepChoose';
import ZatcaStepBusiness from './ZatcaStepBusiness';
import ZatcaStepCreate from './ZatcaStepCreate';
import ZatcaStepOtp from './ZatcaStepOtp';
import ZatcaStepChecks from './ZatcaStepChecks';
import ZatcaStepActivate from './ZatcaStepActivate';
// Import the hook, the texts and the helper.
import { useZatcaGoLive } from '../../hooks/useZatcaGoLive';
import { adminZatcaText } from '../../data/admin/zatca';
import { formatZatcaDate } from '../../utils/buildZatcaModel';

// Go live tab: a short explanation and the six steps in which a new device is connected, with only the current step open; the devices that were replaced are listed below.
// "zatca" is the result of useZatcaStatus. A manager sees the list of steps and nothing else.
export default function ZatcaGoLiveTab({ zatca, canEdit, onOpenDetails, onOpenInvoices }) {
  const { status, applyStatus } = zatca;
  // Read the texts of the tab.
  const { stepsLabel, info, steps, connected, earlierDevices, earlierDevice } = adminZatcaText.setup.goLive;
  // Own the steps; every action answers with the whole status object, which replaces the status.
  const goLive = useZatcaGoLive({ status, applyStatus });
  const { uiStep } = goLive;
  const onboarding = status.onboarding;

  // Content of each step; a manager gets none.
  const bodies = {
    1: <ZatcaStepChoose goLive={goLive} environments={status.environments} sandboxOtp={status.sandboxOtp} />,
    2: <ZatcaStepBusiness goLive={goLive} settings={status.settings} onOpenDetails={onOpenDetails} />,
    3: <ZatcaStepCreate goLive={goLive} />,
    4: <ZatcaStepOtp goLive={goLive} sandboxCode={onboarding?.environment === 'sandbox' ? status.sandboxOtp : ''} />,
    5: <ZatcaStepChecks goLive={goLive} checks={status.checks} passed={Boolean(onboarding?.checksPassed)} productionSet={Boolean(onboarding?.productionSet)} />,
    6: <ZatcaStepActivate goLive={goLive} onOpenInvoices={onOpenInvoices} />,
  };

  // Render the explanation, the steps and the earlier devices.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <FormAlert status="info" message={info(status.sandboxOtp)} />
      {status.device && <p className="text-xs font-semibold text-emerald-700">{connected(status.device.commonName)}</p>}
      {canEdit && <FormAlert status={goLive.error ? 'error' : 'idle'} message={goLive.error} />}
      <ol aria-label={stepsLabel} className="flex flex-col gap-2">
        {steps.map((title, index) => {
          const number = index + 1;
          return (
            <ZatcaGoLiveStep key={title} number={number} title={title} current={number === uiStep} done={number < uiStep}>
              {canEdit ? bodies[number] : null}
            </ZatcaGoLiveStep>
          );
        })}
      </ol>
      {status.archivedDevices.length > 0 && (
        <PanelCard as="section" aria-label={earlierDevices}>
          <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-gold-dark">{earlierDevices}</p>
          <ul className="flex flex-col gap-0.5 text-[11px] text-muted">
            {status.archivedDevices.map((device, index) => (
              <li key={device.id ?? index}>{earlierDevice(device.commonName, device.environmentLabel, formatZatcaDate(device.archivedAt))}</li>
            ))}
          </ul>
        </PanelCard>
      )}
    </div>
  );
}
