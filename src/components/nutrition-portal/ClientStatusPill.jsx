// Import the shared pill, the tone helper, the humanizer and the texts.
import StatusPill from '../member-shared/StatusPill';
import { getPlanTone } from '../../utils/buildAdminNutritionPlanModel';
import { humanizeCode } from '../../utils/humanizeCode';
import { nutritionClientsText } from '../../data/nutritionPortal/clients';

// Pill with the status of the plan of a client; a missing status shows nothing.
export default function ClientStatusPill({ status }) {
  if (!status) return null;
  const label = nutritionClientsText.statusLabels[status] ?? humanizeCode(status);
  return <StatusPill tone={getPlanTone(status)}>{label}</StatusPill>;
}
