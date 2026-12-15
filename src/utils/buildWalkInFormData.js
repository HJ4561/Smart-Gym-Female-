// Build the multipart body of the walk-in request from the details, the photo and the choices made at the desk.
export function buildWalkInFormData({ details, photo, planId, months, facilityIds, payment, paymentReference }) {
  const formData = new FormData();
  // Identity and contact fields.
  formData.append('iqama_number', details.iqamaNumber);
  formData.append('full_name', details.fullName);
  formData.append('phone', details.phone);
  formData.append('email', details.email);
  formData.append('age', details.age);
  formData.append('gender', details.gender);
  // The address is optional, so it is only sent when the receptionist typed one.
  if (details.address) formData.append('address', details.address);
  // Photo taken or chosen at the desk.
  formData.append('photo', photo, photo.name || 'walk-in.jpg');
  // Plan and length; the backend computes the price itself.
  formData.append('plan', String(planId));
  formData.append('duration_months', String(months));
  // Extra facilities travel as one comma separated list of identifiers.
  if (facilityIds.length > 0) formData.append('facilities', facilityIds.join(','));
  // How the person paid, and the number of the terminal slip when there is one.
  formData.append('payment', payment);
  if (paymentReference) formData.append('payment_reference', paymentReference);
  // Language of the emails that carry the receipt and the login details; the website is English only.
  formData.append('language', 'en');
  return formData;
}
