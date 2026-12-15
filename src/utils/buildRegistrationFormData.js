import { t as tr } from '../i18n/translate';
// Build the multipart body of POST /public/register/ from the collected signup data.
export function buildRegistrationFormData({ details, photo, planId, months, livenessToken }) {
  // A signup without the token of the live check is always refused, so it is never built.
  if (typeof livenessToken !== 'string' || livenessToken.trim() === '') {
    throw new Error(tr('The liveness token of the checked photo is required to build the signup.'));
  }
  const formData = new FormData();
  // Identity and contact fields.
  formData.append('iqama_number', details.iqamaNumber);
  formData.append('full_name', details.fullName);
  formData.append('phone', details.phone);
  formData.append('email', details.email);
  formData.append('age', details.age);
  formData.append('gender', details.gender);
  // The address is optional, so it is only sent when the member typed one.
  if (details.address) formData.append('address', details.address);
  // The live selfie taken with the camera; it is the very file that passed the photo check.
  formData.append('photo', photo, 'selfie.jpg');
  // Token of the live check that the photo is bound to.
  formData.append('liveness_token', livenessToken);
  // The referral code is optional, so it is only sent when the member entered or received one.
  if (details.referralCode) formData.append('referral_code', details.referralCode);
  // Language of the confirmation emails; the website is English only.
  formData.append('language', 'en');
  // Plan and duration; the backend computes the price itself.
  formData.append('plan', String(planId));
  formData.append('duration_months', String(months));
  // Password that becomes the member login password.
  formData.append('password', details.password);
  return formData;
}
