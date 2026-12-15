// Import the icons used by the payments page, the checkout panel and the invoice list.
import {
  MdCreditCard,
  MdSchedule,
  MdLock,
  MdReceiptLong,
  MdCreditScore,
  MdLockClock,
  MdBolt,
  MdDownload,
  MdShoppingCart,
  MdCardMembership,
  MdPlayCircle,
  MdEventAvailable,
  MdRestaurantMenu,
  MdBusiness,
  MdOpenInNew,
  MdHourglassBottom,
  MdShoppingBag,
  MdFitnessCenter,
  MdDomain,
  MdOndemandVideo,
} from "react-icons/md";

// Currency of every amount shown on the payments pages; the site charges in Saudi riyals.
const CURRENCY = "SAR";

// Texts, icons and options of the payments page, the checkout panel and the payment result page.
export const paymentsText = {
  // Currency code printed in front of every amount.
  currency: CURRENCY,
  // Header of the page.
  header: {
    title: "Billing & payments",
    highlight: "payments",
    description: "Your subscription, invoices and locker credit in one place.",
    // Word that follows the number of transactions in the first header pill.
    transactionsSuffix: "transactions",
    // Text that precedes the number of pending invoices in the second header pill.
    pendingInvoicesPrefix: "Pending invoices:",
  },
  // Summary tiles.
  tiles: {
    currency: CURRENCY,
    spent: {
      label: "Total spent",
      icon: MdCreditCard,
      caption: "Lifetime spend",
    },
    pending: {
      label: "Pending",
      icon: MdSchedule,
      caption: "Awaiting payment",
      emptyCaption: "No outstanding dues",
    },
    credit: {
      label: "Locker credit",
      icon: MdLock,
      caption: "Pay for courses, sessions and orders",
      // Shown while locker credit is not open yet.
      comingSoon: "Coming soon",
      comingSoonCaption: "Top-ups and paying with credit open soon",
    },
    refunded: {
      label: "Refunded",
      icon: MdReceiptLong,
      caption: "Returned to you",
    },
    // Tile with the time left on the membership of the member.
    membership: {
      label: "Membership left",
      icon: MdHourglassBottom,
      caption: (date) => `Valid until ${date}`,
      noPlan: "No plan",
      expired: "Expired",
      unknown: "--",
      monthWords: { one: "month", many: "months" },
      dayWords: { one: "day", many: "days" },
    },
  },
  // Tabs that split the page into the billing view and the membership view.
  tabs: {
    label: "Payments sections",
    billing: { id: "billing", label: "Billing", icon: MdReceiptLong },
    membership: {
      id: "membership",
      label: "Membership",
      icon: MdCardMembership,
    },
  },
  // Card with the accepted payment methods; cards are never stored by the portal.
  method: {
    eyebrow: "Payment method",
    eyebrowIcon: MdCreditScore,
    title: "Payment methods",
    acceptedTitle: "Accepted local & global methods",
    recentTitle: "Recently used",
    neverStored: "Cards are never stored in this portal.",
    neverStoredIcon: MdLock,
    // Display names of the payment methods the backend reports by code.
    labels: {
      mada: "mada",
      visa: "Visa",
      mastercard: "Mastercard",
      stcpay: "STC Pay",
      applepay: "Apple Pay",
    },
  },
  // Locker credit card.
  credit: {
    eyebrowIcon: MdLockClock,
    eyebrow: "Locker credit",
    liveLabel: "Live",
    // Shown instead of the live label while locker credit is not open yet.
    comingSoonLabel: "Coming soon",
    comingSoonNote:
      "Locker credit top-ups open soon. Your balance will appear here.",
    comingSoonButton: "Coming soon",
    description:
      "Use your locker credit to pay for courses, trainer sessions and shop orders.",
    allocationLabel: "Threshold allocation",
    allocationSuffix: "of",
    capSuffix: "cap",
    topUpLabel: "Top up",
    topUpIcon: MdBolt,
    presetsLabel: "Choose a top-up amount",
    // Amounts offered as quick choices, in riyals; only the ones that fit into the free room are shown.
    presets: [50, 100, 250, 500],
    customLabel: "Custom amount (SAR)",
    customPlaceholder: "Whole riyals, for example 75",
    fullText: "Your locker credit is full.",
  },
  // Transaction ledger card.
  ledger: {
    eyebrow: "Transaction ledger",
    title: "Recent transactions",
    searchPlaceholder: "Search transactions...",
    searchLabel: "Search transactions",
    filterLabel: "Filter by payment method",
    filterName: "Method",
    allMethodsLabel: "All methods",
    // Filters that are sent to the backend; the value of every option is the value the backend knows.
    statusName: "Status",
    statusOptions: [
      { value: "", label: "Any status" },
      { value: "settled", label: "Paid" },
      { value: "pending", label: "Pending" },
      { value: "refunded", label: "Refunded" },
      { value: "failed", label: "Failed" },
    ],
    typeName: "Type",
    typeOptions: [
      { value: "", label: "Any type" },
      { value: "retail", label: "Shop" },
      { value: "locker_topup", label: "Top-up" },
      { value: "trainer_session", label: "Session" },
      { value: "course", label: "Course" },
      { value: "renewal", label: "Membership" },
      { value: "facility_addon", label: "Add-on" },
      { value: "video", label: "Machine video" },
      { value: "class_pass", label: "Class booking" },
      { value: "nutrition_plan", label: "Nutrition plan" },
    ],
    // Day range of the transactions.
    dateGroupLabel: "Transaction date range",
    fromLabel: "From",
    toLabel: "To",
    dateOrderError: "The first day must not be after the last day.",
    // Delay in milliseconds between the last key press in the search field and the request.
    searchDelayMs: 350,
    loadingLabel: "Loading transactions...",
    errorMessage: "We could not load the transactions right now.",
    columns: [
      "Date",
      "Description",
      "Type",
      "Method",
      "Amount",
      "Status",
      "Receipt",
    ],
    receiptLabel: "Receipt",
    receiptIcon: MdDownload,
    // Icon of the receipt link that opens the official receipt in a new tab.
    receiptLinkIcon: MdOpenInNew,
    receiptBusy: "Preparing...",
    receiptError: "The receipt could not be downloaded. Please try again.",
    pageSize: 6,
    previous: "Previous",
    next: "Next",
    paginationLabel: "Transaction pages",
    emptyMessage: "No transactions yet.",
    noMatchMessage: "No transactions match your search.",
    // Number of rows the backend returns at most; a list of exactly this length may have more rows behind it.
    latestLimit: 100,
    latestNote: "Showing your latest 100 transactions.",
    // Pieces of the "Showing X of Y transactions" line.
    showingPrefix: "Showing",
    showingMiddle: "of",
    showingSuffix: "transactions",
    // Readable names of the transaction types known to the backend.
    typeLabels: {
      retail: "Shop",
      locker_topup: "Top-up",
      trainer_session: "Session",
      course: "Course",
      renewal: "Membership",
      facility_addon: "Add-on",
      video: "Machine video",
      class_pass: "Class booking",
      nutrition_plan: "Nutrition plan",
    },
    // Icon of every transaction type; a type without an icon uses the receipt icon.
    typeIcons: {
      retail: MdShoppingBag,
      locker_topup: MdLock,
      trainer_session: MdFitnessCenter,
      course: MdPlayCircle,
      renewal: MdCardMembership,
      facility_addon: MdDomain,
      video: MdOndemandVideo,
      class_pass: MdEventAvailable,
      nutrition_plan: MdRestaurantMenu,
    },
    fallbackTypeIcon: MdReceiptLong,
    // Text shown when a transaction has no type at all.
    unknownType: "Other",
    // Readable names of the transaction statuses known to the backend.
    statusLabels: {
      paid: "Paid",
      pending: "Pending",
      refunded: "Refunded",
      failed: "Failed",
    },
  },
  // Invoice list card.
  invoices: {
    eyebrow: "Billing documents",
    title: "Invoices",
    icon: MdReceiptLong,
    columns: [
      "Invoice",
      "Description",
      "Total",
      "Status",
      "Issued",
      "Download",
    ],
    pageSize: 6,
    emptyMessage: "No invoices yet.",
    downloadLabel: "Download",
    downloadIcon: MdDownload,
    // Accessible name of the download button of one invoice.
    downloadAriaLabel: (number) => `Download invoice ${number}`,
    // Link that opens the official invoice in a new tab when the backend sends one.
    viewLabel: "View invoice",
    viewIcon: MdOpenInNew,
    viewAriaLabel: (number) => `View invoice ${number}`,
    paginationLabel: "Invoice pages",
    previous: "Previous",
    next: "Next",
    showingPrefix: "Showing",
    showingMiddle: "of",
    showingSuffix: "invoices",
    // Readable names of the invoice statuses.
    statusLabels: { paid: "Paid", unpaid: "Unpaid" },
  },
  // Text files that the receipt and invoice buttons download.
  files: {
    receiptTitle: "SMARTGYM RECEIPT",
    invoiceTitle: "SMARTGYM INVOICE",
    labels: {
      reference: "Reference",
      invoiceNumber: "Invoice number",
      date: "Date",
      issued: "Issued on",
      paidOn: "Paid on",
      description: "Description",
      type: "Type",
      method: "Method",
      member: "Member",
      amount: "Amount",
      subtotal: "Subtotal",
      tax: "Tax",
      total: "Total",
      status: "Status",
    },
  },
  // Checkout panel that opens from a top-up or from a pay link.
  checkout: {
    eyebrow: "Checkout",
    title: "Complete your payment",
    loadingLabel: "Loading the price...",
    reviewLabel: "You are paying for",
    amountLabel: "Amount",
    chooseTitle: "How would you like to pay?",
    lockerLabel: "Pay from locker credit",
    lockerIcon: MdLockClock,
    lockerShort: "Locker balance:",
    cardLabel: "Pay by card",
    cardIcon: MdCreditCard,
    cardShort: "Secure card form by Moyasar",
    processingLabel: "Processing...",
    unknownAmount: "The amount is shown on the secure card form.",
    lockerUnavailable: "Your locker credit does not cover this amount.",
    lockerUnknownPrice: "Pay by card to see the amount first.",
    topUpCardOnly: "Locker credit top-ups are paid by card.",
    cancelLabel: "Cancel",
    doneLabel: "Done",
    successTitle: "Payment complete",
    successText:
      "Your payment was received. Your billing details are up to date.",
    errorMessage: "The payment could not be started. Please try again.",
    // Titles and notes that describe what is being paid.
    genericTitle: "Payment",
    topUpTitle: "Locker credit top-up",
    sessionTitle: (trainerName) => `Session with ${trainerName}`,
    fallbackTrainerName: "your coach",
    shopOrderTitle: (orderNumber) => `Shop order ${orderNumber}`,
    courseFreeNote: "This course does not need a payment.",
    sessionNotPendingNote: "This booking is not waiting for payment.",
    orderNotPendingNote: "This order is not waiting for payment.",
    renewalTitle: (planName, months) =>
      `Membership renewal - ${planName} (${months} mo)`,
    renewalFallbackName: "your plan",
    renewalEstimateNote:
      "Estimated price. The exact amount is confirmed when you pay.",
    addonTitle: (name) => `Facility add-on - ${name}`,
    addonOwnedNote: "You already own this add-on.",
    addonNoMonthsNote: "Your membership has no months left for an add-on.",
    addonMissingNote: "This add-on is not available.",
    // Titles and notes of a class booking, a machine video and a nutrition plan.
    classFullTitle: (name) =>
      name
        ? `Class booking - ${name} (whole class)`
        : "Class booking - whole class",
    classSessionTitle: (name, date) =>
      `Class booking - ${[name, date].filter(Boolean).join(" · ") || "single session"}`,
    classFreeNote: "This class does not need a payment.",
    videoTitle: (name) => (name ? `Machine video - ${name}` : "Machine video"),
    videoIncludedNote:
      "This video is included in a plan and cannot be bought on its own.",
    videoOwnedNote: "You already have access to this video.",
    nutritionPlanTitle: (name) =>
      name ? `Nutrition plan - ${name}` : "Nutrition plan",
    planNotPendingNote: "This plan is not waiting for payment.",
    // Choice of the invoice type; it appears only when the member has a saved company.
    invoiceToLabel: "Invoice to",
    personalOption: "Myself (personal invoice)",
    // Texts of the secure card form.
    formAmountLabel: "Amount to pay",
    formLoading: "Loading the secure payment form...",
    formError:
      "The payment form could not be loaded. Please check your connection and try again.",
    formNote: "Payments are processed by Moyasar.",
    formIcon: MdLock,
    // Title and follow-up button of every purpose; the button opens the place where the purchase continues.
    purposes: {
      course: {
        title: "Course",
        action: "Open the course",
        icon: MdShoppingCart,
      },
      trainer_session: {
        title: "Trainer session",
        action: "View my sessions",
        icon: MdShoppingCart,
      },
      shop_order: {
        title: "Shop order",
        action: "View my orders",
        icon: MdShoppingCart,
      },
      renewal: {
        title: "Membership renewal",
        action: "View my membership",
        icon: MdCardMembership,
      },
      facility_addon: {
        title: "Facility add-on",
        action: "View my membership",
        icon: MdCardMembership,
      },
      video: {
        title: "Machine video",
        action: "Back to the machine guide",
        icon: MdPlayCircle,
      },
      class_pass: {
        title: "Class booking",
        action: "Back to classes",
        icon: MdEventAvailable,
      },
      nutrition_plan: {
        title: "Nutrition plan",
        action: "Back to nutrition",
        icon: MdRestaurantMenu,
      },
      locker_topup: {
        title: "Locker credit top-up",
        action: "Back to payments",
        icon: MdShoppingCart,
      },
      fallback: {
        title: "Payment",
        action: "Back to payments",
        icon: MdShoppingCart,
      },
    },
  },
  // Card, rows and form of the companies that receive tax invoices.
  companies: {
    eyebrow: "Tax invoices",
    icon: MdBusiness,
    title: "Companies for tax invoices",
    description:
      "Save a company to receive a company tax invoice with your purchase.",
    emptyMessage: "No companies saved yet.",
    loadingLabel: "Loading your companies...",
    listLabel: "Saved companies",
    addLabel: "Add company",
    editLabel: "Edit",
    removeLabel: "Remove",
    confirmRemoveLabel: "Confirm removal",
    keepLabel: "Keep",
    saveLabel: "Save company",
    savingLabel: "Saving...",
    cancelLabel: "Cancel",
    inactiveLabel: "Inactive",
    vatPrefix: "VAT",
    // Accessible names of the actions of one company row.
    editAriaLabel: (name) => `Edit ${name}`,
    removeAriaLabel: (name) => `Remove ${name}`,
    // Titles and descriptions of the form dialog.
    addTitle: "Add a company",
    addDescription:
      "Enter the company exactly as it is registered with the tax authority.",
    editTitle: "Edit company",
    editDescription: "Change the details of this company.",
    // Labels of the form fields.
    fields: {
      name: "Company name",
      vatNumber: "VAT number",
      crn: "Commercial registration (optional)",
      street: "Street",
      buildingNumber: "Building number",
      additionalNumber: "Additional number (optional)",
      district: "District",
      city: "City",
      postalCode: "Postal code",
    },
    // Messages of the form checks; the VAT message is the sentence of the backend.
    messages: {
      nameRequired: "Enter the company name.",
      nameLength: "The company name must have 2 to 120 characters.",
      vatNumber: "VAT number must be 15 digits and start and end with 3.",
      crn: "The commercial registration must have 10 digits.",
      streetRequired: "Enter the street.",
      buildingNumber: "The building number must have 4 digits.",
      additionalNumber: "The additional number must have 4 digits.",
      districtRequired: "Enter the district.",
      cityRequired: "Enter the city.",
      postalCode: "The postal code must have 5 digits.",
    },
    // Notices after an action.
    notices: {
      saved: "Company saved.",
      removed: "Company removed.",
      saveError: "We could not save this company. Please try again.",
      removeError: "We could not remove this company. Please try again.",
    },
  },
  // Texts of the page the member returns to after paying by card.
  paymentResult: {
    // Shown while the backend verifies the payment.
    verifying: {
      title: "Confirming your payment",
      text: "Please wait a moment while we confirm your payment.",
    },
    // Shown between two checks while the payment is still pending.
    pending: {
      title: "Confirming your payment",
      text: "Your bank is still processing the payment. We keep checking for you.",
    },
    // Shown when the payment is paid.
    paid: {
      title: "PAYMENT CONFIRMED",
      text: "Your payment was received. Thank you!",
    },
    // Shown when the payment was declined; the reason of the backend appears below the text.
    failed: {
      title: "Payment failed",
      text: "Your payment was not completed and nothing was charged. You can go back and try again.",
    },
    // Shown when the payment was received but needs a manual check by the team.
    review: {
      title: "Payment received",
      text: "We received your payment, but it needs a manual check before it can be confirmed. Our team will contact you. You do not need to pay again.",
    },
    // Shown when the payment is still pending after the last check.
    timeout: {
      title: "Still confirming",
      text: "Your payment is taking longer than usual to confirm. Please check again in a moment.",
      action: "Check again",
    },
    // Shown when the payment service could not be reached.
    unreachable: {
      title: "We could not reach the payment service",
      text: "Your payment may still have gone through. Please try again in a moment.",
      action: "Try again",
    },
    // Shown for any other error; the message of the backend appears below the text.
    error: {
      title: "Something went wrong",
      text: "We could not verify this payment.",
    },
    // Shown when the address has no payment id.
    missing: {
      title: "No payment found",
      text: "This page opens after a card payment. Start a payment from your billing page.",
    },
    // Label of the amount line on the paid card.
    amountLabel: "Amount paid",
    // Label of the button that leads back to the payments page.
    backLabel: "Back to payments",
  },
  // Messages of the loading and error states.
  loadingLabel: "Loading your billing...",
  errorMessage: "We could not load your billing right now.",
};
