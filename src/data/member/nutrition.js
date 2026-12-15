// Import the icons used by the nutrition page.
import {
  MdRestaurantMenu,
  MdVerified,
  MdStar,
  MdBreakfastDining,
  MdLunchDining,
  MdDinnerDining,
  MdCookie,
  MdFitnessCenter,
  MdBolt,
  MdAdd,
  MdInfo,
  MdClose,
  MdWaterDrop,
  MdEventNote,
  MdMonitorWeight,
} from "react-icons/md";

// Texts, icons and options of the nutrition page.
export const nutritionText = {
  // Header of the page.
  header: {
    eyebrow: "Clinical sports nutrition",
    eyebrowIcon: MdRestaurantMenu,
    title: "Nutrition & macro sync",
    highlight: "macro sync",
    description:
      "Track macros, log meals and consult certified sports dietitians.",
  },
  // Headings of the specialist directory: the group that follows the spotlight card, and the group shown when no specialist is featured.
  directory: {
    // Search and filters above the directory; an empty value of a filter is not sent to the backend.
    searchPlaceholder: "Search by name, title or specialty...",
    searchLabel: "Search specialists",
    searchDelayMs: 350,
    specialtyName: "Specialty",
    anySpecialtyLabel: "Any specialty",
    availabilityName: "Availability",
    availabilityOptions: [
      { value: "", label: "Any availability" },
      { value: "accepting", label: "Taking clients" },
    ],
    verifiedName: "Credentials",
    verifiedOptions: [
      { value: "", label: "Any credentials" },
      { value: "verified", label: "Verified only" },
    ],
    noMatchMessage: "No specialists match your search.",
    additionalTitle: "Additional specialists",
    allTitle: "Specialists",
    spotlightLabel: "Featured specialist",
  },
  // Specialist card.
  card: {
    verifiedIcon: MdVerified,
    verifiedLabel: "Verified specialist",
    featuredLabel: "Featured",
    acceptingLabel: "Taking clients",
    notAcceptingLabel: "Not taking clients",
    starIcon: MdStar,
    newLabel: "New",
    reviewsSuffix: "reviews",
    yearsSuffix: "yrs experience",
    currency: "SAR",
    rateSuffix: "/ hour",
    maxSpecialties: 3,
    profileLabel: "View profile",
    requestLabel: "Request plan",
  },
  // Message when the list is empty.
  emptyMessage: "No nutrition specialists are available right now.",
  // Plan card of the member.
  plan: {
    eyebrow: "Meal plan",
    title: "My nutrition plan",
    cycleLabel: (weeks) => `${weeks} ${weeks === 1 ? "week" : "weeks"}`,
    targetsTitle: "Daily targets",
    targets: [
      { id: "calories", label: "Calories", unit: "kcal" },
      { id: "protein", label: "Protein", unit: "g" },
      { id: "carbs", label: "Carbs", unit: "g" },
      { id: "fats", label: "Fats", unit: "g" },
      { id: "waterMl", label: "Water", unit: "ml" },
    ],
    activeStatus: "active",
    // A plan that was requested and waits for its payment.
    awaitingPaymentLabel: "Awaiting payment",
    awaitingPaymentNote: "Pay to start this plan.",
    payLabel: (price) => `Pay SAR ${price}`,
    waitingReview: "Waiting for staff review",
    reviewedPrefix: "Reviewed",
    reviewIcon: MdEventNote,
    notesTitle: "Notes from your specialist",
    emptyIcon: MdRestaurantMenu,
    emptyTitle: "No plan yet",
    emptyText:
      "Pick a specialist from the list and request a plan. It is free and takes one step.",
  },
  // Card with every plan of the member; it appears only when the member has more than one plan.
  myPlans: {
    title: "Your plans",
    eyebrow: "All plans",
    icon: MdRestaurantMenu,
    statusLabels: { active: "Active", pending_payment: "Awaiting payment" },
    priceLabel: (price) => `SAR ${price}`,
  },
  // Macro summary card: the daily calorie target, one card per macro and the starter targets message.
  macros: {
    eyebrow: "Today's intake",
    title: "Today's macros",
    target: {
      label: "Daily target",
      progressLabel: "Daily calorie target",
      unit: "kcal",
      consumedSuffix: "consumed",
      leftSuffix: "left",
      overSuffix: "over",
      noTarget: "No target yet",
    },
    // One card per tracked value; the identifiers match the keys of the summary.
    rows: [
      { id: "calories", label: "Calories", unit: "kcal" },
      { id: "protein", label: "Protein", unit: "g" },
      { id: "carbs", label: "Carbs", unit: "g" },
      { id: "fats", label: "Fat", unit: "g" },
    ],
    percentLabel: (percent) => `${percent}%`,
    leftSuffix: "left",
    overSuffix: "over",
    // Message shown while the specialist has not reviewed the targets of the plan yet.
    starter: {
      text: (name) =>
        `Starter targets for your goal — ${name} will review them shortly.`,
      fallbackName: "your specialist",
    },
    note: { icon: MdInfo, text: "Targets come from your meal plan." },
    errorMessage: "We could not load your plan and macros right now.",
  },
  // Body composition card with the latest DEXA scan.
  bodyComposition: {
    eyebrow: "Biometrics (DEXA)",
    title: "Body composition",
    icon: MdMonitorWeight,
    scannedPrefix: "Scanned",
    stats: [
      { id: "bodyFatPercent", label: "Body fat", unit: "%" },
      { id: "leanMassKg", label: "Lean", unit: "kg" },
      { id: "visceralFatKg", label: "Visceral", unit: "kg" },
    ],
    emptyValue: "—",
    emptyMessage:
      "No body scan has been recorded for you yet. Ask the front desk to book one.",
    loadingLabel: "Loading body scan...",
    errorMessage: "We could not load your body scan right now.",
  },
  // Logged meals list and the meal form.
  meals: {
    title: "Logged meals",
    lastLoggedPrefix: "Last logged",
    emptyMessage: "No meals logged yet today.",
    logLabel: "Log a meal",
    logIcon: MdAdd,
    cancelLabel: "Close",
    cancelIcon: MdClose,
    saveLabel: "Save meal",
    savingLabel: "Saving...",
    nameLabel: "Meal name",
    namePlaceholder: "e.g. Chicken wrap",
    typeLabel: "Meal type",
    types: [
      { value: "breakfast", label: "Breakfast", icon: MdBreakfastDining },
      { value: "lunch", label: "Lunch", icon: MdLunchDining },
      { value: "dinner", label: "Dinner", icon: MdDinnerDining },
      { value: "snack", label: "Snack", icon: MdCookie },
      { value: "pre_workout", label: "Pre-workout", icon: MdFitnessCenter },
      { value: "post_workout", label: "Post-workout", icon: MdBolt },
    ],
    defaultType: "lunch",
    proteinLabel: "Protein (g)",
    carbsLabel: "Carbs (g)",
    fatLabel: "Fat (g)",
    macroPlaceholder: "0",
    kcalNote: "Leave calories empty and we work them out from your macros.",
    // Calories field of the meal form.
    caloriesLabel: "Calories (kcal)",
    caloriesPlaceholder: "e.g. 650",
    removeLabel: "Remove",
    removeIcon: MdClose,
    removeError: "We could not remove this meal. Please try again.",
    errorMessage: "We could not save your meal. Please try again.",
  },
  // Water card.
  water: {
    eyebrow: "Hydration",
    title: "Water",
    icon: MdWaterDrop,
    ofLabel: "/",
    unit: "ml",
    quickAmounts: [250, 500, 750],
    quickLabel: (amount) => `+${amount} ml`,
    customLabel: "Custom amount (ml)",
    customPlaceholder: "e.g. 300",
    addLabel: "Add",
    errorMessage: "We could not add the water. Please try again.",
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading nutrition...",
  errorMessage: "We could not load the nutrition specialists right now.",
};
