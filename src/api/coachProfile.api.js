// Import the HTTP helpers, the photo form builder and the model builder.
import { apiGet, apiPatchJson, apiPostForm } from './httpClient';
import { buildImageForm } from '../utils/buildImageForm';
import { buildCoachProfile } from '../utils/buildCoachProfileModel';

// Path of the profile endpoint of the coach portal and of its photo upload.
const PROFILE_PATH = '/coach/me/';
const PHOTO_PATH = '/coach/me/photo/';

// Load the profile of the signed-in coach.
export async function getCoachProfile({ signal } = {}) {
  return buildCoachProfile(await apiGet(PROFILE_PATH, { signal }));
}

// Save the changed fields of the profile; only the fields that changed are sent, and the answer is the full profile.
export async function updateCoachProfile(changes) {
  return buildCoachProfile(await apiPatchJson(PROFILE_PATH, changes));
}

// Upload a new profile photo as the multipart field "image"; the answer is the full profile with the new photo address.
export async function uploadCoachPhoto(file) {
  return buildCoachProfile(await apiPostForm(PHOTO_PATH, buildImageForm(file)));
}
