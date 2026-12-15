// Import the icons used by the profile page.
import {
  MdMail,
  MdCalendarToday,
  MdIosShare,
  MdMonitorWeight,
  MdPercent,
  MdTrendingDown,
  MdTrendingUp,
  MdFitnessCenter,
  MdBolt,
  MdViewInAr,
  MdCamera,
  MdInsights,
  MdVerified,
  MdEmojiEvents,
  MdVerifiedUser,
  MdContactless,
  MdAccountBalanceWallet,
  MdWallet,
  MdOpenInNew,
  MdRefresh,
  MdEdit,
  MdPhotoCamera,
  MdCardGiftcard,
  MdFullscreen,
  MdVpnKey,
} from "react-icons/md";

// Texts, icons and options of the profile page.
export const profileText = {
  // Card that lets the member share a referral code with friends.
  referral: {
    eyebrow: "Invite friends",
    icon: MdCardGiftcard,
    title: "Refer a friend",
    description: "Share your code. You earn a reward when a friend joins.",
    codeLabel: "Your referral code",
    rewardLine: (reward) => `Reward per friend: SAR ${reward}`,
    joinedLabel: "Friends joined",
    earnedLabel: "Earned",
    earnedPrefix: "SAR",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    shareLabel: "Share",
    shareMessage: (code, link) =>
      `Join me at the gym! Use my code ${code}: ${link}`,
  },
  // Header of the page.
  header: {
    title: "Member profile & progress",
    highlight: "progress",
    description: "Your body scans, records and digital access pass.",
  },
  // Summary card with the member name.
  summary: {
    memberBadge: "Member",
    mailIcon: MdMail,
    sinceIcon: MdCalendarToday,
    sincePrefix: "Member since",
    workoutsLabel: "Workouts",
    recordsLabel: "PRs",
    planPrefix: "Plan:",
    exportLabel: "Export dossier",
    exportIcon: MdIosShare,
    exportFileName: "smartgym-member-dossier.json",
    editLabel: "Edit profile",
    editIcon: MdEdit,
    // Tiles on the right of the card: the time left of the membership and the number of visits.
    timeLeftLabel: "Membership left",
    visitsLabel: "Visits",
    noPlanValue: "No plan",
    expiredValue: "Expired",
    // Write the time left of a membership, for example "6 months 1 day"; a part that is zero is left out.
    formatTimeLeft: (months, days) => {
      const parts = [];
      if (months > 0)
        parts.push(`${months} ${months === 1 ? "month" : "months"}`);
      if (days > 0 || parts.length === 0)
        parts.push(`${days} ${days === 1 ? "day" : "days"}`);
      return parts.join(" ");
    },
  },
  // Form panel that opens under the summary card so the member can change personal details and the photo.
  edit: {
    title: "Edit your profile",
    description: "Change your name, phone number, date of birth and photo.",
    // Accessible name of the form panel.
    panelLabel: "Edit profile form",
    // Labels, placeholders and hints of the fields.
    fields: {
      firstName: "First name",
      lastName: "Last name",
      email: "Email",
      phone: "Phone",
      dateOfBirth: "Date of birth",
      photo: "Photo",
    },
    placeholders: {
      firstName: "Your first name",
      lastName: "Your last name",
      phone: "For example +966 5X XXX XXXX",
    },
    emailHint: "To change your email, contact the gym.",
    // Photo chooser.
    photo: {
      chooseLabel: "Choose photo",
      removeChoiceLabel: "Remove choice",
      chooseIcon: MdPhotoCamera,
      hint: "JPEG, PNG or WebP, up to 5 MB.",
      previewAlt: "Preview of the chosen photo",
      currentAlt: "Your current photo",
      // File types the chooser offers.
      accept: "image/jpeg,image/png,image/webp",
    },
    // Loading and failure of the request that reads the current details.
    loadingLabel: "Loading your details...",
    loadErrorMessage: "We could not load your details right now.",
    retryLabel: "Try again",
    retryIcon: MdRefresh,
    // Buttons of the form.
    saveLabel: "Save changes",
    savingLabel: "Saving...",
    cancelLabel: "Cancel",
    // Message shown above the cards after a successful save.
    savedNotice: "Profile updated.",
    // Message shown when the request fails without a readable reason.
    genericError: "We could not save your profile right now. Please try again.",
    // Sentences of the validation rules; the numbers come from the schema so the text and the rules never differ.
    messages: {
      firstNameRequired: "Please enter your first name.",
      firstNameTooLong: (max) =>
        `Your first name can have at most ${max} characters.`,
      lastNameRequired: "Please enter your last name.",
      lastNameTooLong: (max) =>
        `Your last name can have at most ${max} characters.`,
      phoneInvalid: (min, max) =>
        `Enter a phone number of ${min} to ${max} characters, using digits, spaces, plus signs, dashes and brackets.`,
      dateInvalid: "Enter a real date of birth.",
      dateTooEarly: "The date of birth cannot be before 1 January 1900.",
      dateInFuture: "The date of birth cannot be in the future.",
    },
  },
  // Four body metric tiles.
  metrics: {
    weight: {
      label: "Weight",
      icon: MdMonitorWeight,
      unit: "kg",
      scannedPrefix: "Scanned",
    },
    bodyFat: {
      label: "Body fat",
      icon: MdPercent,
      unit: "%",
      sinceFirstScan: "since first scan",
    },
    leanMass: {
      label: "Lean mass",
      icon: MdFitnessCenter,
      unit: "kg",
      sinceFirstScan: "since first scan",
    },
    tonnage: {
      label: "Total tonnage",
      icon: MdBolt,
      unit: "kg",
      caption: "Lifetime cumulative load",
    },
    // Icons that show whether a value rose or fell since the first scan.
    trendUpIcon: MdTrendingUp,
    trendDownIcon: MdTrendingDown,
    // Caption of a value when only one scan exists, and the text of a value that did not change.
    latestCaption: "Latest scan",
    noChange: "No change",
    // Value and caption of the tiles while no body scan exists.
    emptyValue: "--",
    emptyCaption: "No body scan recorded yet",
  },
  // Latest body scan card.
  scan: {
    eyebrow: "Latest body composition",
    icon: MdViewInAr,
    title: "Latest body scan",
    description:
      "Measured by our staff. Your next scan will appear here as soon as it is recorded.",
    silhouetteLabel: "Body silhouette",
    scannedIcon: MdCamera,
    scannedPrefix: "Scanned:",
    fatMassLabel: "Fat mass",
    visceralLabel: "Visceral fat",
    notesLabel: "Notes",
    reportLabel: "View report",
    reportIcon: MdOpenInNew,
    unit: "kg",
    emptyValue: "--",
    emptyMessage:
      "No body scan has been recorded for you yet. Ask the front desk to book one.",
    // Switch between the front and the posterior view of the silhouette.
    viewLabel: "Choose a silhouette side",
    views: { front: "Front", back: "Posterior" },
    silhouetteBackLabel: "Body silhouette, posterior view",
    // Labels drawn next to the silhouette; the values come from the latest scan.
    callouts: {
      lean: (kg) => `Lean: ${kg} kg`,
      fat: (kg) => `Fat: ${kg} kg`,
      bodyFat: (percent) => `Body fat: ${percent}%`,
      scanned: (date) => `Scanned: ${date}`,
    },
    // Summary of the two masses under the silhouette.
    leanTissueLabel: "Lean tissue mass",
    adiposeLabel: "Adipose mass",
  },
  // History chart card.
  history: {
    eyebrow: "Telemetry history",
    subtitle: "From your recorded body scans",
    title: "Lean mass vs body fat %",
    rangeLabel: "Choose a time range",
    ranges: ["1M", "3M", "6M", "1Y", "ALL"],
    defaultRange: "ALL",
    leanLegend: "Lean mass (kg)",
    fatLegend: "Body fat (%)",
    trendWords: { up: "Rising", down: "Falling", steady: "Steady" },
    leanSuffix: "kg Lean",
    fatSuffix: "BF",
    insightIcon: MdInsights,
    insightTitle: "Lean mass pace:",
    insightSuffix: "kg per month between your first and latest scan.",
    emptyMessage:
      "At least two body scans in this period are needed to draw the chart.",
    // Row of three figures under the chart.
    summary: {
      leanLabel: "Lean mass change",
      fatLabel: "Body fat change",
      tonnageLabel: "Tonnage lifted",
      scansCaption: (count) => `Across ${count} scans`,
      netCaption: "Net movement",
      tonnageCaption: "Lifetime total",
      needsScans: "Needs two scans",
      emptyValue: "--",
      unchangedValue: "0",
      kgUnit: "kg",
    },
  },
  // Personal records card.
  records: {
    eyebrow: "Validated achievements",
    eyebrowIcon: MdVerified,
    title: "Personal records",
    badgeSuffix: "PRs",
    description: "Your best lift for every exercise.",
    trophyIcon: MdEmojiEvents,
    footerIcon: MdVerifiedUser,
    footerText: "Keep logging to build your record telemetry history",
    logLabel: "View full log",
    estimatedPrefix: "Est. 1RM",
    repsSuffix: "reps",
    unit: "kg",
    // Number of records the card lists.
    visibleCount: 4,
    emptyMessage: "No personal records yet. Log your first workout to set one.",
  },
  // Digital pass card.
  pass: {
    eyebrow: "Facility clearance",
    activeLabel: "Active",
    title: "Digital pass & NFC key",
    description:
      "Show this code at the entrance. It refreshes automatically, so a screenshot will not work.",
    brand: "SMARTGYM",
    logoIcon: MdFitnessCenter,
    holderLabel: "Cardholder",
    idPrefix: "ID:",
    expiryPrefix: "Expiry:",
    nfcIcon: MdContactless,
    nfcLabel: "NFC Enabled",
    qrLabel: "Membership QR code",
    refreshNote: "The code refreshes automatically every minute",
    inactiveLabel: "Not valid for entry",
    inactiveMessage:
      "Your membership does not allow entry right now. Renew or choose a plan to use your pass.",
    noMembershipMessage:
      "You do not have a membership yet. Choose a plan to get your digital pass.",
    errorMessage:
      "We could not refresh your pass. Check your connection and try again.",
    retryLabel: "Try again",
    retryIcon: MdRefresh,
    plansLabel: "View plans",
    chooseLabel: "Choose a plan",
    appleLabel: "Add to Apple Wallet",
    appleIcon: MdAccountBalanceWallet,
    googleLabel: "Google Wallet",
    googleIcon: MdWallet,
    walletNotice:
      "Wallet passes will be available as soon as the gym issues them for your account.",
    // Live countdown to the next refresh of the code, and the line with the time left of the membership.
    refreshesIn: (seconds) => `Refreshes in ${seconds}s`,
    refreshingLabel: "Refreshing...",
    timeLeftSuffix: "left",
    expiredLabel: "Membership expired",
    // Full-screen view of the code for the front desk.
    deskLabel: "Show at the desk",
    deskIcon: MdFullscreen,
    deskTitle: "Show at the desk",
    deskDescription: "Let the front desk scan this code to check you in.",
    deskHint: "Raise your screen brightness so the code scans quickly.",
  },
  // Cards of the security row: the extra text of the 2-step verification card and the password card.
  security: {
    description:
      "After your password, you also enter a code from your phone or email, so a stolen password alone cannot open your account.",
    password: {
      eyebrow: "Sign-in details",
      icon: MdVpnKey,
      title: "Password",
      description: "Use a password you do not use anywhere else.",
      changeLabel: "Change password",
    },
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading your profile...",
  errorMessage: "We could not load your profile right now.",
};
