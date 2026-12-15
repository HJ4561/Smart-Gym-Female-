// Import shared pieces.
import Button from '../ui/Button';
import ZatcaStepCertificate from './ZatcaStepCertificate';
import StatusPill from '../member-shared/StatusPill';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// List of messages of ZATCA, shown exactly as received.
function Messages({ items, tone }) {
  if (items.length === 0) return null;
  return (
    <ul className={tone === 'error' ? 'text-red-700' : 'text-amber-800'}>
      {items.map((item, index) => (
        <li key={`${index}-${item}`} className="break-words">
          {item}
        </li>
      ))}
    </ul>
  );
}

// Step 5: let ZATCA check sample documents, show the result of each of the six checks and, once every check has passed, get the production certificate.
// A failed check shows ZATCA's errors.
export default function ZatcaStepChecks({ goLive, checks, passed, productionSet }) {
  // Read the texts of the step.
  const { checks: step3 } = adminZatcaText.setup.goLive;

  // Render the button, the failure sentence and the table of the checks.
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" variant={passed ? 'light' : 'primary'} disabled={goLive.busy} onClick={goLive.runChecks} className="uppercase tracking-wide">
          {goLive.busy ? adminZatcaText.workingLabel : step3.buttonLabel}
        </Button>
        {passed && !productionSet && <ZatcaStepCertificate goLive={goLive} />}
      </div>
      {checks.length > 0 && !passed && (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {step3.failureText}
        </p>
      )}
      {checks.length > 0 && (
        <table className="w-full table-fixed text-left text-[11px]">
          <caption className="sr-only">{step3.tableLabel}</caption>
          <thead>
            <tr className="bg-charcoal text-[9.5px] font-semibold uppercase tracking-wide text-cream">
              <th scope="col" className="w-[32%] rounded-l-md px-2 py-1.5">
                {step3.columns.check}
              </th>
              <th scope="col" className="w-[20%] px-2 py-1.5">
                {step3.columns.result}
              </th>
              <th scope="col" className="rounded-r-md px-2 py-1.5">
                {step3.columns.messages}
              </th>
            </tr>
          </thead>
          <tbody>
            {checks.map((check) => (
              <tr key={check.key} className="border-t border-gold-soft/70 align-top">
                <td className="break-words px-2 py-1.5 font-semibold">{check.label}</td>
                <td className="px-2 py-1.5">
                  <StatusPill tone={check.ok ? 'success' : 'danger'}>{check.ok ? step3.passed : step3.failed}</StatusPill>
                </td>
                <td className="break-words px-2 py-1.5">
                  {check.status && <p className="text-muted">{check.status}</p>}
                  <Messages items={check.errors} tone="error" />
                  <Messages items={check.warnings} tone="warning" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
