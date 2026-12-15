// Import the route paths so every script is matched to its page.
import { ROUTES } from "../constants/routes";
// Import the signals that the rest of the application can send to the mascot.
import { MASCOT_SIGNAL } from "../utils/mascotEvents";

// Tuning values for the movement, the placement and the timing of the mascot.
export const mascotConfig = {
  // Free space in pixels that the mascot keeps from the left, right and bottom edges of the page.
  edgeGap: 8,
  // Height in pixels of the sticky header; the mascot and its bubble stay below this line.
  topSafe: 72,
  // Free space in pixels that the mascot keeps from the bottom edge of the screen when it is placed.
  bottomSafe: 16,
  // Distance in pixels between the mascot and the top edge of a tall focused field.
  fieldGap: 8,
  // Distance in pixels from the right edge of a focused field to the mascot, by control type.
  fieldInset: { default: 8, "select-one": 34, search: 34 },
  // Distance in pixels between the mascot and its speech bubble.
  bubbleGap: 8,
  // Fraction of the screen height where the reading line lies; the section under this line is the one being read.
  readingLine: 0.74,
  // Time in milliseconds a new section must stay under the reading line before the mascot walks to it.
  settleMs: 70,
  // Scroll distance in pixels from the top of a page that still counts as the top, where the first section is always the one being read.
  topZone: 40,
  // Distance in pixels from the bottom of the page that still counts as the bottom, where the last section is always the one being read.
  bottomZone: 12,
  // Grid step in pixels used when the mascot looks for an empty place to stand.
  spotStep: 16,
  // Extra free space in pixels the mascot wants around its body when it looks for an empty place.
  spotPadding: 6,
  // How strongly a covered element counts against a place; a place that covers nothing always wins over one that does.
  overlapWeight: 6,
  // Distance in pixels between the content of a section and the mascot when it stands beside the content.
  contentGap: 14,
  // Pull of the preferred side (left, right or centre) on the choice of an empty place; higher values make the side matter more.
  sidePull: 0.4,
  // Pull of the preferred height (top, middle or bottom) on the choice of an empty place.
  levelPull: 0.25,
  // Distance in pixels between the mascot and the element it points at; the hand reaches the last few pixels.
  targetGap: 8,
  // Smallest share of an element that must be visible on screen before the mascot points at it.
  visibleShare: 0.6,
  // Time in milliseconds after a placement when the empty place is searched again, because entrance animations move the content while it is arriving.
  replanMs: 1200,
  // Fastest walking speed in pixels per second, so a long walk never turns into a blur.
  maxSpeed: 2600,
  // How quickly the mascot catches up with its target; higher values mean a shorter delay.
  followSpeed: 10,
  // How quickly the eyes turn towards the target.
  lookSpeed: 14,
  // How quickly the body leans back upright after a movement.
  tiltSpeed: 10,
  // Horizontal speed in pixels per second that produces one degree of lean.
  tiltDivisor: 70,
  // Largest lean of the body in degrees.
  maxTilt: 12,
  // Distance in pixels at which the eyes look as far sideways as they can.
  lookDistance: 120,
  // Largest shift of the eyes in pixels.
  lookRange: 2,
  // Speed that the antenna reacts to, in pixels per second per degree of sway; it trails behind the movement.
  swayDivisor: 16,
  // Largest sway of the antenna in degrees.
  maxSway: 22,
  // Stiffness of the spring that pulls the antenna upright; a higher value gives a quicker wobble.
  swayStiffness: 140,
  // Damping of the antenna spring; a lower value lets it wobble longer after the mascot stops.
  swayDamping: 8,
  // Speed in pixels per second that raises the arms by one degree.
  armDivisor: 12,
  // Largest raise of the arms in degrees.
  maxArm: 42,
  // Stiffness of the spring that returns the arms to their resting place.
  armStiffness: 110,
  // Damping of the arm spring.
  armDamping: 9,
  // Time the mascot "thinks" with three dots before a message appears, in milliseconds.
  thinkingMs: 150,
  // Time in milliseconds that the mascot stays at the opening section of a page, so the greeting can be read even when the visitor scrolls straight away.
  greetingHoldMs: 1800,
  // Time the mascot needs to reach a new place before it starts to speak, in milliseconds.
  arrivalDelayMs: 250,
  // Pause in milliseconds between the end of one message and the walk to the next place of the same section.
  beatPauseMs: 150,
  // Number of messages that are repeated when the visitor comes back to a section that was already explained.
  revisitBeatLimit: 1,
  // Duration of the pop-in animation used when the mascot appears next to a far away section, in milliseconds.
  popMs: 600,
  // Reading time of a section message: a base time plus a time per character, kept between a minimum and a maximum, in milliseconds.
  speech: { baseMs: 1500, perCharMs: 32, minMs: 2600, maxMs: 5200 },
  // Time a field hint stays visible, in milliseconds.
  hintDurationMs: 7000,
  // Pause after the last keystroke before the typed value is checked, in milliseconds.
  validationDelayMs: 650,
  // Time during which a form signal protects its message from being replaced by a field hint, in milliseconds.
  signalHoldMs: 1500,
};

// Short openings that are placed in front of a message when the visitor comes back to a section that was already explained.
export const mascotRevisitLeadIns = [
  "Back again! ",
  "Welcome back! ",
  "Take another look. ",
];

// Moods change the face: "idle", "happy" (wide smile), "shy" (blush, lowered eyes, hand on the cheek) and "worried" (frown).
// Gestures change the arms: "none", "present" (the arm that faces the content opens towards it), "spread" (both arms open wide) and "point" (one arm reaches out and the hand points at the target).
// Every section has a list of beats that the mascot plays one after another, like a shop assistant who walks along the shelves:
//   text, mood and gesture say what is said and how.
//   target is an optional CSS selector, searched inside the section: the mascot walks next to that element, points at it and the element glows while it is explained.
//   onlyWithTarget skips the beat when the target cannot be found or is not on screen, which keeps messages such as "tap this button" truthful.
//   place ("above", "below", "left" or "right", or a list of them) limits the side of the target on which the mascot stands; the side of a list that covers the least content is chosen, and without it every side is considered.
//   glow set to false points at the target without drawing the glowing box around it.
//   side ("left", "right" or "center") and level ("top", "middle" or "bottom") tell where an empty place is preferred when there is no target.

// Builds the beats of a call-to-action banner: an opening line and then the booking button.
const bannerBeats = (text, mood = "shy") => [
  { text, mood, gesture: "present", side: "left", level: "middle" },
  {
    target: '[data-mascot="cta-button"]',
    onlyWithTarget: true,
    place: "below",
    text: "Just tap here. Booking takes a minute!",
    mood: "happy",
    gesture: "point",
  },
];

// Beats of the footer, shared by every page: the booking button, the links, the phone number and the social icons.
const footerBeats = [
  {
    text: "That's the end of the tour! Let me show you how to reach us.",
    mood: "happy",
    gesture: "spread",
    side: "right",
    level: "top",
  },
  {
    target: '[data-mascot="footer-cta"]',
    onlyWithTarget: true,
    text: "Tap Book Free Trial and let us get you started!",
    mood: "happy",
    gesture: "point",
  },
  {
    target: '[data-mascot="footer-links"]',
    onlyWithTarget: true,
    text: "Looking for something? These links open any page.",
    mood: "idle",
    gesture: "point",
  },
  {
    target: '[data-mascot="footer-phone"]',
    onlyWithTarget: true,
    text: "Questions? Call us here. We love a good chat!",
    mood: "happy",
    gesture: "point",
  },
  {
    target: '[data-mascot="footer-social"]',
    onlyWithTarget: true,
    place: ["left", "below"],
    text: "Follow us for daily workouts and say hi!",
    mood: "shy",
    gesture: "point",
  },
];

// Spoken script of every guided section, grouped by page and matched to the data-guide attribute of the section.
const stops = {
  // Home page.
  [ROUTES.HOME]: {
    hero: [
      {
        text: "Hi, I'm Smarty! I'll walk around the site with you.",
        mood: "happy",
        gesture: "spread",
        side: "right",
        level: "middle",
      },
      {
        target: '[data-mascot="hero-cta"]',
        onlyWithTarget: true,
        text: "Tap Book Free Trial and your first class is on us!",
        mood: "happy",
        gesture: "point",
      },
    ],
    stats: [
      // The mascot stands at the left side of the strip and points at the whole strip; no glow box is drawn around it.
      {
        target: '[data-mascot="stats-strip"]',
        place: ["left", "above"],
        glow: false,
        text: "Umm... 500+ members trust us. These numbers make me proud!",
        mood: "happy",
        gesture: "point",
      },
    ],
    why: [
      {
        text: "May I tell you why women love us? Total privacy, female coaches and spotless hygiene.",
        mood: "happy",
        gesture: "present",
        side: "left",
        level: "middle",
      },
      {
        target: "ol li",
        onlyWithTarget: true,
        text: "Every one of these is a promise we keep for you.",
        mood: "happy",
        gesture: "point",
      },
    ],
    programs: [
      {
        text: "These are our programs. Which one feels like you?",
        mood: "happy",
        gesture: "spread",
        side: "center",
        level: "top",
      },
      {
        target: '[data-mascot="programs-all"]',
        onlyWithTarget: true,
        text: "Want to see everything? This button opens every program.",
        mood: "idle",
        gesture: "point",
      },
    ],
    coaches: [
      {
        text: "Meet our coaches. They're lovely, I promise!",
        mood: "happy",
        gesture: "present",
        side: "right",
        level: "middle",
      },
      {
        target: "img",
        onlyWithTarget: true,
        text: "Every coach here is certified and female.",
        mood: "shy",
        gesture: "point",
      },
    ],
    stories: [
      {
        text: "Real members, real stories. They made me a bit emotional.",
        mood: "shy",
        gesture: "none",
        side: "left",
        level: "middle",
      },
      // The mascot stands in the free space beside the carousel, so the review text and the member name stay readable.
      {
        target: '[data-mascot="story-stage"]',
        onlyWithTarget: true,
        place: ["left", "right"],
        text: "Her story is right here. Have a read!",
        mood: "happy",
        gesture: "point",
      },
    ],
    pricing: [
      {
        text: "Simple plans and no hidden fees. Take your time.",
        mood: "idle",
        gesture: "present",
        side: "left",
        level: "middle",
      },
      {
        target: '[data-mascot="pricing-link"]',
        onlyWithTarget: true,
        text: "See every plan side by side right here.",
        mood: "idle",
        gesture: "point",
      },
    ],
    gallery: [
      {
        text: "A peek inside our private studio. No cameras on the floor.",
        mood: "idle",
        gesture: "present",
        side: "right",
        level: "middle",
      },
      {
        target: "img",
        onlyWithTarget: true,
        text: "This is our real studio. Take a closer look!",
        mood: "happy",
        gesture: "point",
      },
    ],
    cta: bannerBeats(
      "Shall we start with a free consultation? I would love that.",
    ),
    footer: footerBeats,
  },
  // About and facilities page.
  [ROUTES.FACILITIES]: {
    hero: [
      {
        text: "Welcome in! Let me show you around our private studio.",
        mood: "happy",
        gesture: "spread",
        side: "right",
        level: "bottom",
      },
    ],
    story: [
      {
        text: "First, a little story: why we built SMARTGYM.",
        mood: "shy",
        gesture: "present",
        side: "center",
        level: "middle",
      },
    ],
    "why-women": [
      {
        text: "Here is why women-only matters: privacy and peace of mind.",
        mood: "idle",
        gesture: "present",
        side: "left",
        level: "middle",
      },
    ],
    zones: [
      {
        text: "We have eight zones. Come, have a look around!",
        mood: "happy",
        gesture: "spread",
        side: "center",
        level: "top",
      },
      {
        target: "article",
        onlyWithTarget: true,
        text: "Every zone has its own purpose. This one is a good start!",
        mood: "happy",
        gesture: "point",
      },
    ],
    equipment: [
      {
        text: "Our equipment is built around how women train.",
        mood: "idle",
        gesture: "present",
        side: "right",
        level: "middle",
      },
      {
        target: "img",
        onlyWithTarget: true,
        text: "Machines chosen for how women move and train.",
        mood: "happy",
        gesture: "point",
      },
    ],
    team: [
      {
        text: "These are our certified female specialists.",
        mood: "shy",
        gesture: "present",
        side: "left",
        level: "middle",
      },
      {
        target: "img",
        onlyWithTarget: true,
        text: "Say hi to the team!",
        mood: "happy",
        gesture: "point",
      },
    ],
    hygiene: [
      {
        text: "We take cleanliness very seriously.",
        mood: "shy",
        gesture: "none",
        side: "right",
        level: "middle",
      },
    ],
    cta: bannerBeats("Would you like a guided tour? It is free!", "happy"),
    footer: footerBeats,
  },
  // Services and programs page.
  [ROUTES.SERVICES]: {
    hero: [
      {
        text: "Welcome to our services! What would you like to try today?",
        mood: "happy",
        gesture: "spread",
        side: "right",
        level: "bottom",
      },
    ],
    programs: [
      {
        text: "Which service would you like? Strength, HIIT, Pilates, yoga or dance?",
        mood: "happy",
        gesture: "spread",
        side: "center",
        level: "top",
      },
      {
        target: "#program-search",
        onlyWithTarget: true,
        text: "Type here to search programs by name or goal.",
        mood: "idle",
        gesture: "point",
      },
      {
        target: '[data-mascot="service-book"]',
        onlyWithTarget: true,
        text: "Found one you like? Tap Book Now.",
        mood: "happy",
        gesture: "point",
      },
    ],
    schedule: [
      {
        text: "Found a class you like? Reserve your spot here.",
        mood: "idle",
        gesture: "present",
        side: "left",
        level: "top",
      },
      {
        target: '[data-mascot="schedule-book"]',
        onlyWithTarget: true,
        text: "This button reserves your place in the class.",
        mood: "happy",
        gesture: "point",
      },
    ],
    goals: [
      {
        text: "Not sure what to pick? Tell me your goal and I'll point you to it.",
        mood: "shy",
        gesture: "present",
        side: "center",
        level: "top",
      },
      {
        target: '[data-mascot="goal-pick"]',
        onlyWithTarget: true,
        text: "Tap your goal and I'll show you the matching programs.",
        mood: "happy",
        gesture: "point",
      },
    ],
    "personal-training": [
      {
        text: "Want one-on-one attention? Our private training pods are made for that.",
        mood: "idle",
        gesture: "present",
        side: "center",
        level: "top",
      },
      {
        target: '[data-mascot="pt-book"]',
        onlyWithTarget: true,
        text: "Ready for your own coach? Book a session here.",
        mood: "happy",
        gesture: "point",
      },
    ],
    cta: bannerBeats(
      "Not sure where to start? Book a free consultation.",
      "happy",
    ),
    footer: footerBeats,
  },
  // Membership page.
  [ROUTES.MEMBERSHIP]: {
    hero: [
      {
        text: "Let's find your plan. No hidden fees, I promise!",
        mood: "happy",
        gesture: "none",
        side: "right",
        level: "bottom",
      },
    ],
    plans: [
      {
        text: "Pick a plan and a billing period. Take your time.",
        mood: "idle",
        gesture: "spread",
        side: "center",
        level: "top",
      },
      {
        target: '[data-mascot="plan-pick"]',
        onlyWithTarget: true,
        text: "Press Join Now on a plan to start your signup.",
        mood: "happy",
        gesture: "point",
      },
    ],
    compare: [
      {
        text: "Compare the plans side by side right here.",
        mood: "idle",
        gesture: "present",
        side: "left",
        level: "top",
      },
      {
        target: "table",
        onlyWithTarget: true,
        text: "Every feature, plan by plan, in one table.",
        mood: "idle",
        gesture: "point",
      },
    ],
    offers: [
      {
        text: "A few extra offers, just for you.",
        mood: "shy",
        gesture: "present",
        side: "center",
        level: "top",
      },
      {
        target: '[data-mascot="offer-book"]',
        onlyWithTarget: true,
        text: "Like an offer? Tap here to claim it.",
        mood: "happy",
        gesture: "point",
      },
    ],
    faq: [
      {
        text: "Got questions? The answers are right here.",
        mood: "idle",
        gesture: "present",
        side: "right",
        level: "top",
      },
      {
        target: "button[aria-expanded]",
        onlyWithTarget: true,
        text: "Tap any question to open its answer.",
        mood: "happy",
        gesture: "point",
      },
    ],
    cta: bannerBeats("Ready to join? Let us get you started."),
    footer: footerBeats,
  },
  // Insights page.
  [ROUTES.INSIGHTS]: {
    hero: [
      {
        text: "Fresh reads from our coaches and nutritionists.",
        mood: "happy",
        gesture: "none",
        side: "right",
        level: "bottom",
      },
    ],
    articles: [
      {
        text: "Lots to read here. Let me help you find something good.",
        mood: "idle",
        gesture: "present",
        side: "center",
        level: "top",
      },
      {
        target: "#article-search",
        onlyWithTarget: true,
        text: "Type a topic here to find an article fast.",
        mood: "happy",
        gesture: "point",
      },
      {
        target: "article",
        onlyWithTarget: true,
        text: "Tap any card to read the full story.",
        mood: "idle",
        gesture: "point",
      },
    ],
    cta: bannerBeats(
      "Want advice made for you? Start with a free consultation.",
    ),
    footer: footerBeats,
  },
  // Contact page.
  [ROUTES.CONTACT]: {
    hero: [
      {
        text: "Ready to book your free trial? I am excited!",
        mood: "happy",
        gesture: "none",
        side: "right",
        level: "bottom",
      },
    ],
    form: [
      {
        text: "Fill in the form and our concierge will reach out. I will help you!",
        mood: "idle",
        gesture: "present",
        side: "right",
        level: "top",
      },
      {
        target: "#fullName",
        onlyWithTarget: true,
        text: "Start by telling me your name right here.",
        mood: "happy",
        gesture: "point",
      },
      {
        target: '[data-mascot="form-submit"]',
        onlyWithTarget: true,
        text: "When you are ready, tap here to book your free trial!",
        mood: "happy",
        gesture: "point",
      },
    ],
    map: [
      {
        text: "Here is where to find us. Come and say hi!",
        mood: "happy",
        gesture: "present",
        side: "center",
        level: "top",
      },
      {
        target: "iframe",
        onlyWithTarget: true,
        text: "Our studio is right here on the map.",
        mood: "happy",
        gesture: "point",
      },
    ],
    faq: [
      {
        text: "Quick answers to the most common questions.",
        mood: "idle",
        gesture: "present",
        side: "right",
        level: "top",
      },
    ],
    cta: [
      {
        text: "Prefer chat? The green WhatsApp button is always there.",
        mood: "shy",
        gesture: "present",
        side: "left",
        level: "middle",
      },
    ],
    footer: footerBeats,
  },
  // Page shown for an address that does not exist.
  notFound: {
    "not-found": [
      {
        text: "Oops, this page is missing. Let's head back home.",
        mood: "worried",
        gesture: "none",
        side: "right",
        level: "middle",
      },
      {
        target: 'a[href="/"]',
        onlyWithTarget: true,
        text: "This button takes us straight back home.",
        mood: "happy",
        gesture: "point",
      },
    ],
    footer: footerBeats,
  },
};

// Every text the mascot can say.
export const mascotMessages = {
  // Scripts of the guided sections.
  stops,
  // Hint shown while a specific field is focused, matched by the id of the field.
  fieldHints: {
    fullName: "What should we call you?",
    phone: "Add your WhatsApp number so we can reach you.",
    email: "Email is optional. Add it for a written confirmation.",
    goal: "Pick the goal that matters most to you.",
    message: "Share any injuries or preferences. We keep it private.",
    "program-search": "Search programs by name or goal.",
    "article-search": "Search articles by topic.",
    "article-sort": "Choose how the articles are ordered.",
  },
  // Hint used when a field has no specific text, matched by the type of the control.
  typeHints: {
    search: "Type to filter the results.",
    email: "Enter your email address.",
    tel: "Enter your phone number.",
    textarea: "Write your message here.",
    "select-one": "Choose an option from the list.",
  },
  // Hint used when neither the id nor the type of the field is known.
  defaultHint: "Go ahead, I'm listening.",
  // Feedback while the visitor types an email address.
  email: {
    valid: "Perfect, that email looks good!",
    invalid: "That email looks incomplete. Try name@example.com.",
  },
  // Feedback while the visitor types a phone number.
  phone: {
    valid: "Great, we'll message you on this number.",
    invalid: "Use 10 to 16 digits, like +966 50 123 4567.",
  },
  // Builds the friendly line shown after the visitor has typed a name.
  nameGreeting: (firstName) => `Nice to meet you, ${firstName}!`,
  // Messages for signals sent by the forms, together with the mood of the mascot.
  signals: {
    [MASCOT_SIGNAL.FORM_SUCCESS]: {
      text: "Booked! Our concierge will contact you soon.",
      mood: "happy",
    },
    [MASCOT_SIGNAL.FORM_ERROR]: {
      text: "Something went wrong. Please try WhatsApp instead.",
      mood: "worried",
    },
    [MASCOT_SIGNAL.PARKED]: {
      text: "Okay, I'll wait right here. Double-tap me and I'll guide you again!",
      mood: "happy",
      duration: 5000,
    },
    [MASCOT_SIGNAL.FORM_INVALID]: {
      text: "A few fields need a second look. Check the red notes.",
      mood: "worried",
    },
  },
};
