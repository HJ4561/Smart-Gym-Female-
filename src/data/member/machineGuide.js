// Import the icons used by the machine guide.
import {
  MdOndemandVideo,
  MdQrCode2,
  MdSearch,
  MdTouchApp,
  MdPlayArrow,
  MdAccessibilityNew,
  MdArrowForward,
  MdRestartAlt,
  MdPause,
  MdAdd,
  MdSensors,
  MdTipsAndUpdates,
  MdQrCodeScanner,
  MdPlayCircleOutline,
  MdBolt,
} from "react-icons/md";

// Texts, icons and options of the machine guide page.
export const machineGuideText = {
  // Header of the page.
  header: {
    title: "Exercise catalog",
    highlight: "catalog",
    description: "Scan a machine QR or search to see how to use it.",
    countSuffix: "exercises available",
  },
  // QR lookup card.
  lookup: {
    eyebrow: "Enter QR tag ID",
    title: "Direct station sync & reader",
    description:
      "Type the tag printed on the machine, or scan its QR code with your phone camera.",
    inputIcon: MdQrCode2,
    placeholder: "e.g. SG-MCH-0B1022",
    inputLabel: "QR tag ID",
    badge: "Station",
    buttonLabel: "Lookup",
    buttonIcon: MdSearch,
    notFound:
      "No station was found for this tag. Please check the tag on the machine.",
    errorMessage: "We could not look that tag up. Please try again.",
    // Camera reader of the card.
    scanLabel: "Scan QR",
    scanIcon: MdQrCodeScanner,
    scanningTitle: "Point the camera at the QR code",
    scanningDescription: "The machine opens as soon as the code is read.",
    startingLabel: "Starting the camera...",
    closeCameraLabel: "Close camera",
    scanErrors: {
      unsupported:
        "The camera is not available here. Open the site over a secure connection or type the machine tag.",
      denied:
        "Camera access is blocked. Allow it in your browser settings or type the machine tag.",
      failed: "We could not start the camera. Type the machine tag instead.",
      notMachine:
        "This code is not a machine tag. Scan the QR code printed on the machine.",
    },
  },
  // Player panel with the selected exercise.
  player: {
    icon: MdTouchApp,
    title: "Select an exercise",
    description:
      "Choose from the list below or scan a QR tag to load machine telemetry.",
    placeholderIcon: MdPlayArrow,
    placeholderTitle: "Machine guide",
    placeholderDetails:
      "Pick an exercise or scan a machine QR code to see how to use it.",
    cuesTitle: "Technique cues",
    selectedDescription: "Follow these cues for a safe and effective set.",
    noCues: "No technique notes have been added for this exercise yet.",
    videoLabel: "Watch tutorial",
    // Heading of the numbered technique phases.
    phasesEyebrow: "Execution protocol",
    phasesTitle: "Technique phases",
  },
  // Card with the videos of the selected machine.
  videos: {
    icon: MdOndemandVideo,
    title: "Videos",
    planLine: (plan, includes) =>
      `Your plan: ${[plan, includes].filter(Boolean).join(" · ")}`,
    empty: "No videos for this machine yet.",
    loadingLabel: "Loading the videos...",
    errorMessage: "We could not load the videos.",
    retryLabel: "Try again",
    // Icon in front of every video title, so a video row is recognised at a glance.
    rowIcon: MdPlayCircleOutline,
    watchLabel: "Watch video",
    buyLabel: (price) => `Buy SAR ${price}`,
    includedLabel: (plans) => `Included in ${plans}`,
    plansLabel: "View plans",
    minutes: (count) => `${count} min`,
  },
  // Muscle summary strip.
  muscles: {
    icon: MdAccessibilityNew,
    emptyText: "Select an exercise to see the muscles it trains.",
    primary: "Primary",
    secondary: "Secondary",
    category: "Category",
    emptyValue: "—",
    compoundLabel: "Compound movement",
    qrTagLabel: "QR tag",
  },
  // Card with the recommended weight, the intensity and the cadence of the selected exercise.
  targets: {
    icon: MdBolt,
    eyebrow: "Training targets",
    title: "Training target",
    recommended: "Recommended",
    weightUnit: "kg",
    intensity: "Intensity",
    cadence: "Cadence",
    emptyValue: "—",
  },
  // Catalogue of machines; the filter chips are built from the categories of the loaded exercises.
  catalog: {
    title: "All exercises",
    badge: "Library",
    filterLabel: "Filter exercises",
    filterName: "Category",
    viewLabel: "View",
    viewIcon: MdArrowForward,
    emptyMessage: "No exercises in this group yet.",
  },
  // Rest timer card.
  timer: {
    eyebrow: "Recovery protocol",
    badge: "Local timer",
    title: "Rest timer",
    defaultSeconds: 90,
    pausedLabel: "Paused",
    runningLabel: "Running",
    doneLabel: "Done",
    description:
      "Optimal parasympathetic recovery cycle for hypertrophy & power output.",
    startLabel: "Start Rest",
    pauseLabel: "Pause",
    startIcon: MdPlayArrow,
    pauseIcon: MdPause,
    resetIcon: MdRestartAlt,
    resetLabel: "Reset timer",
    presets: [30, 60, 90],
  },
  // Set logger card.
  logger: {
    eyebrow: "Session log",
    setPrefix: "Set #",
    title: "Log a set",
    emptyDescription:
      "Select an exercise from the catalog to activate precision telemetry.",
    readyDescription: "Logging sets for",
    weightLabel: "Weight (kg)",
    weightPlaceholder: "0.0",
    repsLabel: "Target reps",
    repsPlaceholder: "10",
    rpeLabel: "RPE / Effort",
    rpeOptions: [
      { value: "10", label: "RPE 10 (Max effort)" },
      { value: "9", label: "RPE 9 (1 rep in reserve)" },
      { value: "8", label: "RPE 8 (2 reps in reserve)" },
      { value: "7", label: "RPE 7 (3 reps in reserve)" },
      { value: "6", label: "RPE 6 (4 reps in reserve)" },
    ],
    defaultRpe: "8",
    addLabel: "Log set & start rest",
    addIcon: MdAdd,
    savingLabel: "Saving...",
    syncIcon: MdSensors,
    syncNote:
      "Every set is saved to your workout and your personal records update automatically.",
    loggedTitle: "Logged sets",
    rpePrefix: "RPE",
    prLabel: "PR",
    prMessage: "New personal record! Great lift.",
    errorMessage: "We could not save this set. Please try again.",
    finishLabel: "Finish workout",
    finishingLabel: "Finishing...",
    finishError: "We could not finish your workout. Please try again.",
    finishedPrefix: "Workout finished:",
    finishedSetsSuffix: "sets",
    finishedTonnageSuffix: "kg lifted",
  },
  // Coach tip card.
  tip: {
    icon: MdTipsAndUpdates,
    title: "SmartGym Coach Tip",
    text: "Scan the QR code on any machine with your phone camera to open its guide, then log each set right here.",
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading the exercise catalog...",
  errorMessage: "We could not load the exercise catalog right now.",
};
