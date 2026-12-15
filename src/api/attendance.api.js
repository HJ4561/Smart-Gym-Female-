// Import the HTTP helpers, the mappers, the download helper and the texts.
import { apiDownload, apiGet, apiPostJson } from './httpClient';
import { buildHeatmap, buildHourly, buildLedger, buildMilestones, buildOpenVisit, buildStats, buildZones } from '../utils/buildAttendanceModel';
import { downloadBlob } from '../utils/downloadBlob';
import { attendanceText } from '../data/member/attendance';

// Load everything the attendance page shows at once: the summary, the hourly load, the top zones, the milestones and the open visit.
// The first four requests are required; the recent visits are an optional extra, so their failure becomes an empty list.
export async function getAttendance({ signal } = {}) {
  const checkInsRequest = apiGet('/attendance/check-ins/', { signal }).catch((error) => {
    if (error?.name === 'AbortError') throw error;
    return [];
  });

  const [summary, hourly, arenas, milestones, checkIns] = await Promise.all([
    apiGet('/attendance/summary/', { signal }),
    apiGet('/attendance/hourly/', { signal }),
    apiGet('/attendance/arenas/', { signal }),
    apiGet('/attendance/milestones/', { signal }),
    checkInsRequest,
  ]);

  return {
    stats: buildStats(summary),
    hourly: buildHourly(hourly),
    zones: buildZones(arenas),
    milestones: buildMilestones(milestones),
    openVisit: buildOpenVisit(checkIns),
  };
}

// Load the heatmap of one year.
export async function getHeatmap(year, { signal } = {}) {
  const answer = await apiGet('/attendance/heatmap/', { query: { year }, signal });
  return buildHeatmap(answer, year);
}

// Load one page of the visit ledger.
export async function getLedger({ page, perPage }, { signal } = {}) {
  const answer = await apiGet('/attendance/ledger/', { query: { page, per_page: perPage }, signal });
  return buildLedger(answer);
}

// Download the visit ledger as the CSV file prepared by the backend.
export async function downloadLedgerCsv({ signal } = {}) {
  const { blob, filename } = await apiDownload('/attendance/ledger/export/', { signal });
  downloadBlob(filename || attendanceText.ledger.exportFileName, blob);
}

// Claim the reward of a milestone and return its reward code.
export async function claimMilestone(id, { signal } = {}) {
  const answer = await apiPostJson(`/attendance/milestones/${id}/claim/`, undefined, { signal });
  return { rewardCode: typeof answer?.reward_code === 'string' ? answer.reward_code : '' };
}

// Close an open visit.
export function checkOutVisit(id, { signal } = {}) {
  return apiPostJson(`/attendance/check-ins/${id}/check-out/`, undefined, { signal });
}
