// Import icons used by the join pages.
import {
  MdPersonAdd,
  MdBadge,
  MdPhotoCamera,
  MdCardMembership,
  MdPayment,
  MdLockOpen,
  MdVerifiedUser,
  MdHealthAndSafety,
} from "react-icons/md";

// Hero content of the join page.
export const joinHero = {
  // Tag above the headline.
  tag: "Become a Member",
  // Tag icon.
  tagIcon: MdPersonAdd,
  // Headline.
  title: "Join SMARTGYM today.",
  // Highlighted phrase.
  highlight: "today.",
  // Supporting paragraph.
  description:
    "Four quick steps: your details, a live face check for gate access, your plan and a secure online payment.",
  // Trust pills.
  pills: [
    { icon: MdLockOpen, label: "Secure Moyasar Payment" },
    { icon: MdVerifiedUser, label: "100% Female-Only Space" },
    { icon: MdHealthAndSafety, label: "Mada, Visa, Mastercard & STC Pay" },
  ],
  // Hero photograph.
  image: "home/gallery-free-weights.webp",
  // Hero photograph description.
  imageAlt: "Free-weights area with dumbbell racks, benches and mirrors on the SMARTGYM floor",
};

// Steps of the signup, in the order the member sees them.
export const joinSteps = [
  { id: "details", label: "Details", icon: MdBadge },
  { id: "selfie", label: "Face check", icon: MdPhotoCamera },
  { id: "plan", label: "Plan", icon: MdCardMembership },
  { id: "payment", label: "Payment", icon: MdPayment },
];

// Options of the gender field.
export const genderOptions = [
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "other", label: "Other" },
];

// Durations offered for a membership, from 1 to 24 months.
export const durationOptions = Array.from({ length: 24 }, (_, index) => ({
  value: String(index + 1),
  label: index === 0 ? "1 month" : `${index + 1} months`,
}));

// Names the backend uses for each form field, grouped by the step that owns the field.
export const stepOfApiField = {
  iqama_number: "details",
  full_name: "details",
  phone: "details",
  email: "details",
  age: "details",
  gender: "details",
  address: "details",
  password: "details",
  photo: "selfie",
  liveness_token: "selfie",
  referral_code: "details",
  plan: "plan",
  duration_months: "plan",
};

// Maps the backend field names of the details step to the names used by the form.
export const formFieldOfApiField = {
  iqama_number: "iqamaNumber",
  full_name: "fullName",
  phone: "phone",
  email: "email",
  age: "age",
  gender: "gender",
  address: "address",
  password: "password",
  referral_code: "referralCode",
};

// Texts of the details step.
export const detailsStep = {
  title: "Your details",
  description: "These details create your membership. Your email and password become your member login.",
  submitLabel: "Continue to face check",
};

// Texts of the face check step, the second step of the signup.
export const selfieStep = {
  title: "Live face check",
  description:
    "Your photo is used at the gate to recognise you. We first make sure it is really you, live in front of the camera. Uploads are not accepted.",
  startLabel: "Start live check",
  retryLabel: "Try again",
  captureLabel: "Take photo",
  retakeLabel: "Retake",
  continueLabel: "Continue to plan",
  backLabel: "Back",
  verifyingLine: "Checking your photo...",
  previewLabel: "Live camera preview",
  previewAlt: "Your live selfie",
  // Messages for camera problems.
  errors: {
    unsupported: "This browser cannot open the camera. Please use a recent browser over a secure (https) connection.",
    denied: "Camera access was blocked. Allow the camera in your browser settings and try again.",
    failed: "The camera could not be started. Please check that no other app is using it.",
    tooLarge: "The photo is too large. Please retake it.",
  },
};

// Texts of the live check: the labels of the progress indicator and the messages of the check itself.
export const liveSelfieText = {
  // Labels under the three progress dots, in the order of the moves.
  progressLabels: ["Look straight", "Turn one way", "Turn the other way"],
  // Label of the progress indicator for assistive technology.
  progressAriaLabel: "Live check progress",
  // Guidance shown when no face is visible and the backend sent no hint.
  noFaceHint: "We cannot see your face. Face the camera in good light.",
  // Messages shown when the check cannot go on; sentences of the backend are shown exactly as they arrive.
  errors: {
    start: "We could not start the live check. Please try again in a moment.",
    timeout: "The live check took too long. Please try again and follow the instructions on the screen.",
    connection: "The connection was lost during the live check. Please check your internet and try again.",
    notAccepted: "We could not confirm a clear live photo. Please try again.",
    photoCheck: "We could not check your photo right now. Please try again in a moment.",
  },
};

// Texts of the optional referral code of the details step.
export const referralText = {
  label: "Referral Code",
  placeholder: "e.g., 6777M63K",
  applyLabel: "Apply",
  // Shown when the code is valid; {name} is replaced by the first name of the member who shared it.
  valid: "Referred by {name}.",
  // Shown when the code is valid but the backend sent no name.
  validWithoutName: "Referral code applied.",
  errors: {
    unavailable: "We could not check the code right now. You can still continue; it is checked again when you continue to payment.",
    invalid: "This referral code isn't valid. Check it, or leave it empty.",
  },
};

// Texts of the plan step.
export const planStep = {
  title: "Choose your plan",
  description: "Pick a plan and how long you want to join. The final amount is confirmed by the system before you pay.",
  durationLabel: "Membership length",
  estimateLabel: "Estimated total",
  estimateNote: "The amount charged is confirmed on the next step.",
  submitLabel: "Continue to payment",
  backLabel: "Back",
  missingPlan: "Please choose a plan to continue.",
  genericError: "We could not create your signup right now. Please try again in a moment.",
};

// Texts of the payment step.
export const paymentStep = {
  title: "Pay securely",
  description: "Card and STC Pay details go directly to Moyasar. They never touch our servers.",
  totalLabel: "Amount to pay",
  backLabel: "Change plan",
  loading: "Loading the secure payment form...",
  error: "The payment form could not be loaded. Please check your connection and try again.",
};

// Texts of the page the member returns to after paying.
export const paymentResult = {
  // Shown while the backend verifies the payment.
  verifying: { title: "Confirming your payment", text: "Please wait a moment while we confirm your payment." },
  // Shown when the payment is still pending after several checks.
  timeout: {
    title: "Still confirming",
    text: "Your payment is taking longer than usual to confirm. Please check again in a moment.",
    action: "Check again",
  },
  // Shown when the payment is paid; it waits for admin approval and does not activate the account yet.
  paid: {
    title: "PAYMENT CONFIRMED",
    text: "Your payment is recorded and is waiting for admin approval. Your member account becomes active only after approval, and you will receive an email once it is approved.",
  },
  // Shown when the payment was received but needs a manual check by the team before it can be confirmed.
  review: {
    title: "Payment received",
    text: "We received your payment, but it needs a manual check before it can be confirmed. Our team will contact you by e-mail or phone. You do not need to pay again.",
  },
  // Shown when the payment was declined.
  failed: {
    title: "Payment failed",
    text: "Your payment was not completed. Use the same Iqama number and email to continue your signup and pay again.",
    action: "Try again",
  },
  // Shown when the payment service could not be reached.
  unreachable: {
    title: "We could not reach the payment service",
    text: "Your payment may still have gone through. Please try again in a moment.",
    action: "Retry",
  },
  // Shown for any other error.
  error: { title: "Something went wrong", text: "We could not verify this payment." },
  // Shown when the address has no payment id.
  missing: { title: "No payment found", text: "This page opens after a payment. Start your signup to continue.", action: "Start signup" },
  // Label of the link back to the home page.
  homeLabel: "Back to home",
};
