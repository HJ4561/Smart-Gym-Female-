// Import the HTTP helpers and the model builders.
import { apiDelete, apiGet, apiPatchJson, apiPostJson } from './httpClient';
import { buildAdminMachineVideo, buildAdminMachineVideos, buildVideoBody } from '../utils/buildAdminMachineVideoModel';

// Base paths of the machine video endpoints of the admin console.
const MACHINES_BASE = '/admin/machines';
const VIDEOS_BASE = '/admin/machine-videos';

// Load the videos of one machine.
export async function getAdminMachineVideos(machineId, { signal } = {}) {
  return buildAdminMachineVideos(await apiGet(`${MACHINES_BASE}/${encodeURIComponent(machineId)}/videos/`, { signal }));
}

// Add a video to a machine from validated form values; a video added here belongs to the gym, so no coach is sent.
export async function createAdminMachineVideo({ machineId, values }) {
  return buildAdminMachineVideo(await apiPostJson(`${MACHINES_BASE}/${encodeURIComponent(machineId)}/videos/`, buildVideoBody(values)));
}

// Change a video with the body of changed fields (the form fields and is_active) and return the video built from the answer.
export async function updateAdminMachineVideo({ id, changes }) {
  return buildAdminMachineVideo(await apiPatchJson(`${VIDEOS_BASE}/${encodeURIComponent(id)}/`, changes));
}

// Delete a video; the answer has no body.
export async function deleteAdminMachineVideo({ id }) {
  await apiDelete(`${VIDEOS_BASE}/${encodeURIComponent(id)}/`);
}
