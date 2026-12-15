// Import the texts and the download helper.
import { profileText } from '../data/member/profile';
import { downloadTextFile } from '../utils/downloadCsv';

// Return a function that downloads the dossier of the member as a JSON file; the signed pass token is never part of it.
export function useDossierExport(member, profile) {
  // Collect the personal details, the scans, the records and the lifetime totals into one readable document.
  return () => {
    const { latestScan } = profile;
    const dossier = {
      member: { name: member.fullName, email: member.email, passId: member.passId, plan: profile.planLabel, memberSince: profile.memberSince },
      latestScan: latestScan
        ? {
            date: latestScan.date,
            weightKg: latestScan.weightKg,
            bodyFatPercent: latestScan.bodyFatPercent,
            leanMassKg: latestScan.leanMassKg,
            fatMassKg: latestScan.fatMassKg,
            visceralFatKg: latestScan.visceralFatKg,
          }
        : null,
      scanHistory: profile.scans.map(({ date, weightKg, bodyFatPercent, leanMassKg }) => ({ date, weightKg, bodyFatPercent, leanMassKg })),
      personalRecords: profile.records.map(({ exercise, weightKg, reps, estimatedOneRepMaxKg, achievedOn }) => ({ exercise, weightKg, reps, estimatedOneRepMaxKg, achievedOn })),
      totals: { workouts: profile.workouts, personalRecords: profile.personalRecords, lifetimeTonnageKg: profile.totalTonnageKg },
    };
    downloadTextFile(profileText.summary.exportFileName, JSON.stringify(dossier, null, 2), 'application/json;charset=utf-8');
  };
}
