// Import the icons of the walk-in page.
import { MdBadge, MdPerson, MdMail, MdCall, MdCake, MdWc, MdHome, MdPhotoCamera, MdUploadFile, MdRefresh, MdCheckCircle, MdPayments, MdCreditCard, MdReceiptLong, MdPersonAddAlt1, MdMeetingRoom, MdAddCircleOutline } from 'react-icons/md';

// Texts, icons and options of the walk-in page of the front desk.
export const deskWalkInText = {
  // Header of the page.
  header: {
    title: 'Add a walk-in',
    highlight: 'walk-in',
    description: 'Sign up a person who is standing at the desk, take the payment and activate the membership at once.',
  },
  // Section titles of the form.
  sections: { details: 'Member details', photo: 'Photo', plan: 'Plan and length', facilities: 'Extra facilities', payment: 'Payment' },
  // Icons and texts of the detail fields.
  fields: {
    iqamaNumber: { label: 'Iqama Number', icon: MdBadge, placeholder: '2XXXXXXXXX' },
    fullName: { label: 'Full Name', icon: MdPerson, placeholder: 'e.g., Ayesha Khan' },
    email: { label: 'Email Address', icon: MdMail, placeholder: 'ayesha@example.com' },
    phone: { label: 'Phone Number', icon: MdCall, placeholder: '05X XXX XXXX' },
    age: { label: 'Age', icon: MdCake, placeholder: 'e.g., 28' },
    gender: { label: 'Gender', icon: MdWc },
    address: { label: 'Address', icon: MdHome, placeholder: 'Street, district, city' },
  },
  // Photo of the new member, taken at the desk or chosen from a file.
  photo: {
    description: 'Take a clear photo of the face. It is used at the gate to recognise the member.',
    takeLabel: 'Take a photo',
    takeIcon: MdPhotoCamera,
    captureLabel: 'Capture',
    cancelCameraLabel: 'Cancel',
    chooseLabel: 'Choose a file',
    chooseIcon: MdUploadFile,
    retakeLabel: 'Retake photo',
    retakeIcon: MdRefresh,
    previewAlt: 'Photo of the new member',
    liveLabel: 'Live camera preview',
    fileInputLabel: 'Photo file',
    maxBytes: 4 * 1024 * 1024,
    errors: { missing: 'Add a photo of the member.', type: 'Choose an image file.', size: 'The photo must be smaller than 4 MB.' },
  },
  // Plan, length and the price shown by the backend.
  plan: {
    planGroupLabel: 'Membership plan',
    durationLabel: 'Length',
    selectedIcon: MdCheckCircle,
    loading: 'Loading the plans...',
    error: 'We could not load the plans right now.',
    empty: 'There is no active plan to choose from.',
    missing: 'Choose a plan.',
    perMonth: 'per month',
  },
  // Extra facilities that are added on top of the plan.
  facilities: {
    groupLabel: 'Extra facilities',
    optionalNote: 'Optional. Tick a facility to add it to this membership.',
    loading: 'Loading the facilities...',
    error: 'We could not load the facilities right now.',
    empty: 'There are no extra facilities.',
    // Shown on a facility that cannot be added to a membership.
    notBookable: 'Not available as an add-on',
  },
  // Price card; the amount comes from the quote of the backend.
  quote: { label: 'Amount to collect', loading: 'Calculating the price...', error: 'The price could not be calculated. Check the plan and try again.', placeholder: 'Choose a plan to see the price.', icon: MdReceiptLong, currency: 'SAR' },
  // How the person paid at the desk; "value" is what the backend expects.
  payment: {
    groupLabel: 'How did they pay?',
    options: [
      { value: 'cash', label: 'Cash', icon: MdPayments },
      { value: 'card_terminal', label: 'Card terminal', icon: MdCreditCard },
    ],
    referenceLabel: 'Terminal slip number',
    referenceHint: 'Optional. The number printed on the card terminal slip.',
    referencePlaceholder: 'e.g., 004512',
    missing: 'Choose how they paid: cash or card terminal.',
  },
  // Submit button, the check list shown while something is missing and the generic failure text.
  submit: { label: 'Add member', busyLabel: 'Adding...', icon: MdPersonAddAlt1 },
  genericError: 'We could not add this member. Please check the details and try again.',
  // Result shown after a member was added.
  success: {
    title: 'Member added',
    icon: MdCheckCircle,
    labels: { name: 'Name', email: 'Email', pass: 'Pass', plan: 'Valid', amount: 'Collected', payment: 'Payment' },
    validRange: (from, to) => `${from} to ${to}`,
    checkInLabel: 'Check them in',
    checkInIcon: MdMeetingRoom,
    addAnotherLabel: 'Add another walk-in',
    addAnotherIcon: MdAddCircleOutline,
    fallbackDetail: 'Member added. Their login details are on the way by email.',
  },
};
