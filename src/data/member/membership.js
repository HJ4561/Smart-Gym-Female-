// Import the icons used by the membership page.
import { MdCardMembership, MdEventAvailable, MdPin, MdTimer, MdAcUnit, MdCheckCircle, MdAutorenew, MdPool, MdRefresh, MdAddCircleOutline } from 'react-icons/md';

// Currency of every amount shown on the membership page; the site charges in Saudi riyals.
const CURRENCY = 'SAR';

// Texts, icons and options of the member Membership page: the current plan, the renewal card and the facility add-ons.
export const membershipText = {
  // Currency code printed in front of every amount.
  currency: CURRENCY,
  // Header of the page.
  header: {
    title: 'My membership',
    highlight: 'membership',
    description: 'See your plan, renew it and add extra facilities.',
  },
  // Messages of the loading and error states of the whole page.
  loadingLabel: 'Loading your membership...',
  errorMessage: 'We could not load your membership right now.',
  // Label of the retry button inside a card that failed on its own.
  retryLabel: 'Try again',
  retryIcon: MdRefresh,
  // Card with the current membership.
  current: {
    eyebrow: 'Current plan',
    eyebrowIcon: MdCardMembership,
    // Name shown when the plan has no readable name.
    fallbackPlanName: 'Membership',
    passLabel: 'Pass number',
    passIcon: MdPin,
    startLabel: 'Started on',
    expiryLabel: 'Expires on',
    dateIcon: MdEventAvailable,
    visitLabel: 'Visit length',
    visitIcon: MdTimer,
    featuresTitle: 'Included in your plan',
    featureIcon: MdCheckCircle,
    // Sentence shown for a frozen plan when the date it ends is known.
    frozenUntil: (date) => `Frozen until ${date}`,
    frozenIcon: MdAcUnit,
    // Words that describe the days left, counted on the gym clock.
    daysLeft: {
      today: 'Ends today',
      one: '1 day left',
      many: (days) => `${days} days left`,
      endedOne: 'Ended 1 day ago',
      endedMany: (days) => `Ended ${days} days ago`,
    },
  },
  // Card shown instead of all other cards when the member has no membership at all.
  noMembership: {
    title: 'You do not have a membership yet.',
    description: 'Choose a plan to get your digital pass and start training.',
    action: 'View plans',
  },
  // Card that renews the membership.
  renewal: {
    eyebrow: 'Renewal',
    eyebrowIcon: MdAutorenew,
    title: 'Renew your membership',
    description: 'Choose a plan and for how long you want to renew.',
    plansLabel: 'Choose a plan',
    monthsLabel: 'Choose the length of the renewal',
    // Lengths offered, in months; the backend accepts exactly these.
    monthOptions: [1, 3, 6, 12],
    // Label of one length button.
    monthLabel: (months) => (months === 1 ? '1 month' : `${months} months`),
    // Small badge on the longest length when the yearly rate saves money.
    savingBadge: (percent) => `Save ${percent}%`,
    // Price line of one plan tile.
    planPrice: (amount) => `${CURRENCY} ${amount} a month`,
    priceMissing: 'Price not available',
    // Estimate under the buttons; the amount is an estimate and the sentence below it says so.
    estimate: (amount, period) => `About ${CURRENCY} ${amount} (${period})`,
    estimateNote: 'The exact price is confirmed when you pay.',
    action: 'Renew membership',
    // Number of features shown on a plan tile.
    visibleFeatures: 2,
    // Messages of a failed plans request.
    plansFailed: 'We could not load the plans right now.',
  },
  // Card that lists the facility add-ons.
  addons: {
    eyebrow: 'Add-ons',
    eyebrowIcon: MdPool,
    title: 'Facility add-ons',
    description: 'Add a facility to your pass for the rest of your membership.',
    // Sentences of one add-on row; the amounts are formatted by the component.
    monthlyPrice: (amount) => `${CURRENCY} ${amount} a month`,
    monthsLeft: (months) => `${months} ${months === 1 ? 'month' : 'months'} left on your membership`,
    priceLabel: 'Add-on price',
    buyLabel: 'Buy add-on',
    buyIcon: MdAddCircleOutline,
    // Accessible name of the buy button of one facility.
    buyAriaLabel: (name) => `Buy add-on ${name}`,
    ownedLabel: 'Owned',
    ownedUntil: (date) => `until ${date}`,
    // Name shown when a facility has no readable name.
    fallbackName: 'Facility',
    // Reasons why an add-on cannot be bought.
    noMonthsReason: 'Your membership has no months left.',
    unavailableReason: 'Not available.',
    // Alternative text of the photo of a facility.
    photoAlt: (name) => `${name} photo`,
    emptyMessage: 'No facility add-ons are available right now.',
    failedMessage: 'We could not load the facility add-ons right now.',
  },
};
