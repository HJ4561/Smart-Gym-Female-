// Import the icons used by the page.
import {
  MdRestaurant,
  MdPendingActions,
  MdLocalFireDepartment,
  MdEgg,
  MdBakeryDining,
  MdOpacity,
  MdWaterDrop,
  MdAddCircleOutline,
  MdArrowForward,
  MdRestaurantMenu,
} from "react-icons/md";

// Texts, icons and options of the "My nutrition" page.
export const myNutritionText = {
  // Header of the page; the title and the goal line come from the plan when the member has one.
  header: {
    eyebrow: "My nutrition",
    eyebrowIcon: MdRestaurant,
    title: "Personalized Nutrition Plan",
    description: "Your daily targets and the guidance of your nutritionist.",
    goalPrefix: "Goal:",
  },
  // Notices above the cards.
  notice: {
    icon: MdPendingActions,
    reviewLead: "Pending review by your nutritionist.",
    reviewText: (name) =>
      `These are starter targets for your goal — ${name} will adjust them for you.`,
    fallbackName: "your nutritionist",
    paymentLead: "Awaiting payment.",
    paymentText: "Pay to start this plan.",
    payLabel: (price) => `Pay SAR ${price}`,
  },
  // Card with the five daily targets; "id" names the tracked value, "targetKey" its target in the plan and "consumedKey" its amount in the summary.
  targets: {
    title: "Daily targets",
    subtitle: "Today so far",
    items: [
      {
        id: "calories",
        label: "Calories",
        unit: "kcal",
        targetKey: "calories",
        consumedKey: "calories",
        icon: MdLocalFireDepartment,
      },
      {
        id: "protein",
        label: "Protein",
        unit: "g",
        targetKey: "protein",
        consumedKey: "protein",
        icon: MdEgg,
      },
      {
        id: "carbs",
        label: "Carbs",
        unit: "g",
        targetKey: "carbs",
        consumedKey: "carbs",
        icon: MdBakeryDining,
      },
      {
        id: "fats",
        label: "Fats",
        unit: "g",
        targetKey: "fats",
        consumedKey: "fats",
        icon: MdOpacity,
      },
      {
        id: "water",
        label: "Water",
        unit: "ml",
        targetKey: "waterMl",
        consumedKey: "water",
        icon: MdWaterDrop,
      },
    ],
    logLabel: "Log a meal or water",
    logIcon: MdAddCircleOutline,
  },
  // Card with the message of the nutritionist.
  message: {
    eyebrow: "Message from your nutritionist",
    fallbackName: "Your nutritionist",
    pending: (name) =>
      `${name} will leave you a message here after reviewing your plan.`,
    reviewedPrefix: "Reviewed",
    profileLabel: "View profile / change goal",
    profileIcon: MdArrowForward,
  },
  // Invitation shown to a member without a plan.
  empty: {
    icon: MdRestaurantMenu,
    title: "No plan yet",
    text: "Pick a specialist from the list and request a plan. It is free and takes one step.",
    action: "Choose a specialist",
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading your nutrition plan...",
  errorMessage: "We could not load your nutrition plan right now.",
};
