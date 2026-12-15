// Import the HTTP helper.
import { apiGet } from './httpClient';
// Import the builder of the video list.
import { buildMachineVideos } from '../utils/buildMachineVideosModel';

// Load the videos of one machine with the plan of the member and the access rules; the answer is already shaped for the card.
export async function getMachineVideos(exerciseId, { signal } = {}) {
  return buildMachineVideos(await apiGet(`/workouts/exercises/${encodeURIComponent(exerciseId)}/videos/`, { signal }), exerciseId);
}
