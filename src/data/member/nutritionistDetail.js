// Import the icons used by the specialist profile page.
import {
  MdArrowBack,
  MdPersonSearch,
  MdVerified,
  MdRestaurantMenu,
  MdInfoOutline,
  MdCheckCircle,
  MdStar,
  MdStarOutline,
  MdEventAvailable,
  MdWorkspacePremium,
  MdGroups,
  MdPayments,
  MdFlag,
  MdRateReview,
  MdFitnessCenter,
  MdLocalFireDepartment,
  MdBalance,
  MdSelfImprovement,
  MdDirectionsRun,
} from "react-icons/md";

// Texts, icons and options of the specialist profile page and its plan request panel.
export const nutritionistDetailText = {
  // Link back to the directory.
  backLabel: "Back to nutritionists",
  backIcon: MdArrowBack,
  // State shown when the specialist does not exist.
  notFound: {
    icon: MdPersonSearch,
    title: "Specialist not found",
    text: "This specialist does not exist or is no longer listed.",
    actionLabel: "Back to nutritionists",
  },
  // Profile card.
  verifiedIcon: MdVerified,
  verifiedLabel: "Verified specialist",
  starIcon: MdStar,
  featuredLabel: "Featured",
  acceptingLabel: "Taking clients",
  notAcceptingLabel: "Not taking clients",
  newLabel: "New",
  reviewsSuffix: "reviews",
  clientsSuffix: "clients",
  yearsSuffix: "yrs experience",
  currency: "SAR",
  rateSuffix: "/ hour",
  eyebrow: "Sports nutrition",
  acceptingIcon: MdEventAvailable,
  // Four figure tiles under the profile header; the caption of the rating tile depends on the number of reviews.
  stats: {
    rating: {
      icon: MdStarOutline,
      caption: (reviews) =>
        reviews > 0 ? `${reviews} reviews` : "No reviews yet",
    },
    experience: { icon: MdWorkspacePremium, caption: "Years experience" },
    clients: { icon: MdGroups, caption: "Clients coached" },
    rate: { icon: MdPayments, caption: "Per hour" },
    emptyValue: "—",
  },
  aboutTitle: "About",
  emptyBio: "No biography has been added yet.",
  // Steps that explain how a plan works.
  how: {
    title: "How it works",
    steps: [
      {
        icon: MdFlag,
        title: "Pick your goal",
        text: "You get daily calorie, protein, carb and water targets for it straight away.",
      },
      {
        icon: MdRestaurantMenu,
        title: "Log your meals",
        text: "Track what you eat on the nutrition page against those targets.",
      },
      {
        icon: MdRateReview,
        title: "Get reviewed",
        text: "Your nutritionist checks in and fine-tunes the plan as you go.",
      },
    ],
  },
  // Icon of every goal of the request panel; the goal codes match the codes of the backend.
  goalIcons: {
    hypertrophy: MdFitnessCenter,
    fat_loss: MdLocalFireDepartment,
    recomp: MdBalance,
    maintenance: MdSelfImprovement,
    endurance: MdDirectionsRun,
  },
  // Plan request panel.
  requestTitle: "Request a nutrition plan",
  requestIcon: MdRestaurantMenu,
  requestDescription: (name) =>
    `Requesting here adds a plan with ${name}. Your other plans stay as they are.`,
  freeNote: "It is free and starts right away.",
  paidNote:
    "One-time fee, paid securely at checkout. Your plan starts as soon as it is paid.",
  goalLabel: "Your goal",
  goalPlaceholder: "Choose a goal",
  requestLabel: "Request my plan",
  requestingLabel: "Requesting...",
  errorMessage: "We could not request your plan. Please try again.",
  existingPlanLine: (name) => `Your current plan: ${name}`,
  notAcceptingNotice: "This specialist is not taking new clients right now.",
  noticeIcon: MdInfoOutline,
  // Confirmation after the plan was requested.
  success: {
    icon: MdCheckCircle,
    title: "Your plan has been created.",
    text: "A specialist will review it.",
    targetsTitle: "Your daily targets",
    openLabel: "Open my nutrition page",
  },
};
