// Import icons used by the insights page content.
import {
  MdAutoStories,
  MdEmojiEvents,
  MdFavorite,
  MdFitnessCenter,
  MdRestaurant,
  MdScience,
  MdSelfImprovement,
  MdVerifiedUser,
} from "react-icons/md";

// Hero content of the insights page.
export const insightsHero = {
  // Tag above the headline.
  tag: "Expert Fitness & Wellness Insights",
  // Tag icon.
  tagIcon: MdAutoStories,
  // Headline.
  title: "Knowledge that empowers your strength.",
  // Highlighted phrase.
  highlight: "strength.",
  // Supporting paragraph.
  description:
    "Evidence-based physiology, hormone-informed nutrition, and regenerative protocols curated specifically for the modern woman's lifestyle.",
  // Trust pills.
  pills: [
    { icon: MdVerifiedUser, label: "Written by Female Specialists" },
    { icon: MdScience, label: "Evidence-Based Guidance" },
    { icon: MdRestaurant, label: "Hormone-Informed Nutrition" },
  ],
  // Hero photograph.
  image: "about/zone-yoga.webp",
  // Focal point of the photo inside the hero frame, so the main subject is never cut off.
  imageClass: "object-[50%_20%]",
  // Hero photograph description.
  imageAlt: "Women stretching together on mats in a warm wood-panelled studio",
  // Overlay title.
  overlayTitle: "Expert Library",
  // Overlay caption.
  overlayCaption: "Curated by our specialists",
};

// Content of the article toolbar and the article grid.
export const insightsGrid = {
  // Search placeholder.
  searchPlaceholder: "Search articles, workouts, recipes, topics...",
  searchLabel: "Search articles",
  categoryName: "Category",
  sortName: "Sort",
  // Category filters.
  categories: [
    "Training Science",
    "Nutrition & Macros",
    "Recovery",
    "Women's Health",
    "Success Stories",
  ],
  // Sort options.
  sortOptions: [
    { value: "newest", label: "Newest" },
    { value: "oldest", label: "Oldest" },
  ],
  // Grid heading tag.
  gridTag: "In-Depth Guides",
  // Grid heading.
  gridTitle: "Curated Reads for Wellness",
  // Text shown while the articles are loading.
  loading: "Loading articles...",
  // Message shown when no article matches the filters.
  emptyMessage:
    "No articles match your search. Try another keyword or category.",
};

// Names of the article categories sent by the backend as slugs, written exactly like the filter chips of the design.
export const articleCategoryLabels = {
  // Workouts, programming and exercise science.
  training: "Training Science",
  // Food, macros and meal planning.
  nutrition: "Nutrition & Macros",
  // Rest, sleep and regeneration.
  recovery: "Recovery",
  // Member transformation stories.
  cases: "Success Stories",
};

// Icon shown on each article card for its category.
export const categoryIcons = {
  "Training Science": MdFitnessCenter,
  "Nutrition & Macros": MdRestaurant,
  Recovery: MdSelfImprovement,
  "Women's Health": MdFavorite,
  "Success Stories": MdEmojiEvents,
};

// Articles displayed in the insights grid.
export const articles = [
  {
    id: "lift-heavy",
    category: "Training Science",
    title: "Why Women Should Lift Heavy: Debunking the 'Bulky' Myth for Good",
    excerpt:
      "The physiological facts of testosterone levels, bone mineral density, and metabolic efficiency for women.",
    date: "2024-10-10",
    readTime: 5,
    image: "insights/lift-heavy.webp",
    alt: "Trainer coaching a client through a plank exercise in a bright gym",
  },
  {
    id: "pcos",
    category: "Nutrition & Macros",
    title: "Managing PCOS Through Dietary Adjustments and Protein Pacing",
    excerpt:
      "Evidence-based nutritional protocols to stabilize insulin resistance and sustain high energy levels throughout busy days.",
    date: "2024-10-06",
    readTime: 7,
    image: "insights/pcos-nutrition.webp",
    alt: "Silhouette of a woman meditating on a wooden deck at sunrise",
  },
  {
    id: "steam",
    category: "Recovery",
    title: "The Restorative Power of Contrast Steam & Deep Sleep for Cortisol",
    excerpt:
      "How eucalyptus steam suites and parasympathetic down-regulation accelerate muscular repair and reduce stress.",
    date: "2024-09-28",
    readTime: 4,
    image: "insights/steam-sleep.webp",
    alt: "Close-up of a hand gripping a loaded barbell on a gym floor",
  },
  {
    id: "pelvic-floor",
    category: "Women's Health",
    title:
      "Pelvic Floor and Deep Core Recovery: Safe Postnatal Return to Fitness",
    excerpt:
      "Diastasis recti assessment and targeted breath mechanics to restore midline stability before jumping back into HIIT.",
    date: "2024-09-21",
    readTime: 6,
    image: "insights/pelvic-floor.webp",
    alt: "Hand holding a television remote in front of a screen",
  },
  {
    id: "deadlift-journey",
    category: "Success Stories",
    title:
      "From Gym Intimidation to Deadlifting 80kg: Dr. Saman's 6-Month Journey",
    excerpt:
      "How a practicing cardiologist found an unapologetic sanctuary for strength, mental clarity, and sustainable health.",
    date: "2024-09-15",
    readTime: 5,
    image: "insights/deadlift-journey.webp",
    alt: "Fit woman in sportswear doing sit-ups in a gym",
  },
  {
    id: "fueling",
    category: "Nutrition & Macros",
    title: "Pre-Workout vs Post-Workout Fueling: What Women Need to Know",
    excerpt:
      "Simple local dietary swaps to ensure your muscles are primed before training and properly replenished afterwards.",
    date: "2024-09-09",
    readTime: 5,
    image: "insights/fueling.webp",
    alt: "Woman in orange leggings doing crunches on a wooden floor",
  },
  {
    id: "zone2",
    category: "Training Science",
    title:
      "Zone 2 Cardio vs HIIT: Balancing Heart Health Without Spiking Adrenals",
    excerpt:
      "Why chronic high-intensity cardio can stall fat loss in females and how intentional low-intensity base work fixes it.",
    date: "2024-09-02",
    readTime: 8,
    image: "insights/zone2-hiit.webp",
    alt: "Women exercising together on pink mats in a bright studio",
  },
  {
    id: "fascia",
    category: "Recovery",
    title:
      "Fascial Release and Mobility: Why 15 Minutes Daily Changes Everything",
    excerpt:
      "Combat posture collapse from desk work and long commutes using targeted foam roller and lacrosse ball techniques.",
    date: "2024-08-26",
    readTime: 4,
    image: "insights/fascial-release.webp",
    alt: "Colourful healthy salad bowl with avocado, chickpeas and tomatoes",
  },
  {
    id: "bone-density",
    category: "Women's Health",
    title:
      "Strength Training for Bone Density: Why Women in Their 40s and 50s Can't Afford to Skip It",
    excerpt:
      "Protecting skeletal longevity and preventing osteoporosis through axial loading and progressive resistance training.",
    date: "2024-08-19",
    readTime: 6,
    image: "insights/bone-density.webp",
    alt: "Woman in a black sports top resting a barbell across her back",
  },
];

// Content of the closing call to action.
export const insightsCta = {
  // Banner tag.
  tag: "Ready to start?",
  // Headline.
  title: "Start with a free consult.",
  // Highlighted phrase.
  highlight: "free consult.",
  // Description.
  description:
    "Free 30-minute consultation. If our programs aren't right for you, you walk away owing nothing. Experience the sanctuary crafted for your longevity.",
  // Primary button label.
  primaryLabel: "Book Free Consult",
  // Secondary button label.
  secondaryLabel: "Chat on WhatsApp",
};

// Texts of the single article page.
export const articleDetail = {
  // Label of the link back to the article list.
  backLabel: "Back to all articles",
  // Text shown while the article is loading.
  loading: "Loading article...",
  // Text shown when the article could not be loaded.
  error: "We could not load this article right now. Please try again.",
  // Browser tab title used until the article has loaded.
  seoFallbackTitle: "Article",
  // Unit written after the reading time in the line under the introduction.
  readTimeUnit: "min read",
  // Character placed between the items of the line under the introduction.
  metaSeparator: "•",
};
