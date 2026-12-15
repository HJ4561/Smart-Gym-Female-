// Import icons used by the home page content.
import {
  MdLock,
  MdWorkspacePremium,
  MdSanitizer,
  MdInsights,
  MdFitnessCenter,
  MdVideocamOff,
  MdSpa,
  MdSchedule,
  MdLocalFireDepartment,
  MdSelfImprovement,
  MdMusicNote,
  MdAccessibilityNew,
  MdBolt,
} from "react-icons/md";
// Import route constants.
import { ANCHORS } from "../constants/routes";

// Content of the hero section at the top of the home page.
export const homeHero = {
  // Headline split into the lines that are stacked on the screen.
  titleLines: ["Stronger", "starts", "here."],
  // Words that take turns in the first line of the headline, each one typed and erased in sequence; the first word equals the first title line.
  rotatingWords: ["Stronger", "Faster", "Bolder", "Fitter"],
  // Supporting sentence shown under the headline.
  description:
    "A private, safe and powerful fitness sanctuary built exclusively for women, with elite certified female coaches.",
  // Label of the main outlined action.
  primaryCta: "Book Free Trial",
  // Label of the quiet secondary link.
  secondaryCta: "View Membership",
  // Background videos of the hero, compressed and stored in the public folder.
  media: {
    // Wide 1080p video used when the screen is wider than it is tall.
    landscape: `${import.meta.env.BASE_URL}videos/hero-landscape.mp4`,
    // Vertical 1080p video used on phones and tablets held upright.
    portrait: `${import.meta.env.BASE_URL}videos/hero-portrait.mp4`,
  },
};

// Headline statistics shown under the hero.
export const homeStats = [
  // Members statistic.
  {
    value: "500+",
    label: "Active Members",
  },
  // Coaches statistic.
  {
    value: "15",
    label: "Female Coaches",
  },
  // Classes statistic.
  {
    value: "30+",
    label: "Weekly Classes",
  },
  // Privacy statistic.
  {
    value: "100%",
    label: "Women-Only Space",
  },
];

// Content of the "why choose us" section: eight reasons revealed one by one by the clock needle.
export const whyChoose = {
  // Section tag.
  tag: "Why choose us",
  // Section title.
  title: "Engineered specifically for women's strength.",
  // Highlighted phrase.
  highlight: "women's strength.",
  // Section description.
  subtitle:
    "Every detail is built around you: total privacy, expert female coaches and results you can measure.",
  // Accessible label for the animated clock dial.
  dialLabel: "Eight reasons to train at SMARTGYM",
  // Eight reasons, listed in clockwise order starting from the top of the dial.
  reasons: [
    { icon: MdLock, title: "Women-Only Privacy" },
    { icon: MdWorkspacePremium, title: "Certified Female Coaches" },
    { icon: MdVideocamOff, title: "Zero Cameras on Floors" },
    { icon: MdSanitizer, title: "Clinical Hygiene" },
    { icon: MdInsights, title: "Smart Progress Tracking" },
    { icon: MdFitnessCenter, title: "30+ Weekly Classes" },
    { icon: MdSpa, title: "Spa-Grade Recovery" },
    { icon: MdSchedule, title: "Open Early, Close Late" },
  ],
};

// Content of the programs carousel.
export const homePrograms = {
  // Section tag.
  tag: "Our programs",
  // Section title.
  title: "Tailored classes for every journey.",
  // Highlighted phrase.
  highlight: "every journey.",
  // Program cards.
  items: [
    {
      id: "weight-loss",
      // Icon shown on the round badge of the card.
      icon: MdLocalFireDepartment,
      level: "All Levels",
      title: "Weight Loss",
      description:
        "Metabolic conditioning engineered for sustainable fat oxidation.",
      duration: "45 min",
      image: "services/metabolic-fat-burn.webp",
      // Focal point that keeps the main subject of the photo inside the card crop.
      imagePosition: "object-[50%_45%]",
      alt: "Woman in a white sports top swinging heavy battle ropes with fierce focus",
    },
    {
      id: "strength",
      // Icon shown on the round badge of the card.
      icon: MdFitnessCenter,
      level: "Intermediate",
      title: "Strength Training",
      description:
        "Progressive barbell and dumbbell lifting focused on bone density and tone.",
      duration: "55 min",
      image: "services/barbell-strength.webp",
      // Focal point that keeps the main subject of the photo inside the card crop.
      imagePosition: "object-[50%_45%]",
      alt: "Woman in sportswear setting up for a barbell deadlift in an industrial gym",
    },
    {
      id: "yoga",
      // Icon shown on the round badge of the card.
      icon: MdSelfImprovement,
      level: "Beginner",
      title: "Yoga & Stretch",
      description:
        "Restorative vinyasa flows to restore fascia, mobility, and deep breath.",
      duration: "60 min",
      image: "services/vinyasa-flow.webp",
      // Focal point that keeps the main subject of the photo inside the card crop.
      imagePosition: "object-[50%_50%]",
      alt: "Woman in white leggings and a teal top holding a seated backbend pose on a yoga mat",
    },
    {
      id: "zumba",
      // Icon shown on the round badge of the card.
      icon: MdMusicNote,
      level: "High Energy",
      title: "Zumba Dance",
      description:
        "Upbeat rhythmic cardio choreographed to empowering international beats.",
      duration: "50 min",
      image: "services/zumba-dance.webp",
      // Focal point that keeps the main subject of the photo inside the card crop.
      imagePosition: "object-[50%_50%]",
      alt: "Instructor and women following a dance workout in a bright studio",
    },
    {
      id: "pilates",
      // Icon shown on the round badge of the card.
      icon: MdAccessibilityNew,
      level: "Core Focus",
      title: "Mat Pilates",
      description:
        "Isometric core alignment, deep pelvic floor strength, and postural refinement.",
      duration: "45 min",
      image: "services/reformer-pilates.webp",
      // Focal point that keeps the main subject of the photo inside the card crop.
      imagePosition: "object-[50%_50%]",
      alt: "Three women stretching sideways over arc barrels in a bright Pilates studio",
    },
    {
      id: "hiit",
      // Icon shown on the round badge of the card.
      icon: MdBolt,
      level: "Advanced",
      title: "HIIT Cardio",
      description:
        "High-intensity intervals structured to elevate endurance without joint strain.",
      duration: "40 min",
      image: "services/hiit-cardio.webp",
      // Focal point that keeps the main subject of the photo inside the card crop.
      imagePosition: "object-[50%_40%]",
      alt: "Athletic woman driving battle ropes against a white brick wall",
    },
  ],
  // Label of the link that opens the full programs page.
  viewAllLabel: "View all",
  // Label of the card join link.
  joinLabel: "Join",
};

// Words shown when the backend leaves a detail of a coach empty.
export const coachFallbackText = {
  // Name used when the coach has no display name.
  name: "Coach",
  // Badge used when the coach has no specialty.
  badge: "Coach",
  // Job title used when the coach has no title.
  role: "Fitness Coach",
};

// Content of the coaches section.
export const homeCoaches = {
  // Section tag.
  tag: "Meet your coaches",
  // Section title.
  title: "Guided by our top female fitness specialists.",
  // Highlighted phrase.
  highlight: "top female fitness specialists.",
  // Section description.
  subtitle:
    "Passionate coaches holding international accreditations who prioritize safe technique, empowerment, and individual pacing.",
  // Text shown while the coaches are loading.
  loadingLabel: "Loading our coaches...",
  // Label of each booking button.
  ctaLabel: "Book Session",
  // Accessible labels of the circular carousel controls.
  controls: {
    // Name announced for the whole carousel region.
    carouselLabel: "Our coaches",
    // Label of the button that rotates to the previous coach.
    previousLabel: "Show previous coach",
    // Label of the button that rotates to the next coach.
    nextLabel: "Show next coach",
    // Label of the button that stops the automatic rotation.
    pauseLabel: "Pause automatic rotation",
    // Label of the button that restarts the automatic rotation.
    playLabel: "Start automatic rotation",
    // Prefix of the label given to every coach picker dot and side figure.
    showLabel: "Show coach",
    // Name announced for the group of picker dots.
    dotsLabel: "Choose a coach",
  },
  // Coaches shown on the carousel; each image is a transparent cutout stored in src/assets/images/coaches.
  items: [
    {
      name: "Ayla Malik",
      badge: "Head Coach",
      role: "Head Coach & Biomechanics Specialist",
      bio: "Former national athlete with CSCS & MSc Sports Science. 9+ years optimizing female kinetic chains.",
      tags: ["CSCS Certified", "Barbell Master"],
      image: "coaches/ayla-malik.webp",
      imageAlt: "Portrait of Coach Ayla Malik, head coach",
    },
    {
      name: "Zara Siddiqui",
      badge: "HIIT Coach",
      role: "Functional HIIT & Strength Coach",
      bio: "ACE Certified Personal Trainer specializing in metabolic conditioning and stamina development.",
      tags: ["ACE - CPT", "Cardio Conditioning"],
      image: "coaches/zara-siddiqui.webp",
      imageAlt: "Portrait of Coach Zara Siddiqui, HIIT coach",
    },
    {
      name: "Maya Khan",
      badge: "Pre/Post Natal",
      role: "Pelvic Floor & Natal Specialist",
      bio: "Certified Diastasis Recti and post-partum rehabilitation practitioner with 7 years clinical guidance.",
      tags: ["Prenatal Dip.", "Pelvic Health"],
      image: "coaches/maya-khan.webp",
      imageAlt: "Portrait of Coach Maya Khan, pelvic floor specialist",
    },
    {
      name: "Fatima Noor",
      badge: "Pilates",
      role: "STOTT Pilates & Core Master",
      bio: "International STOTT Pilates instructor focusing on spinal decompression, posture, and deep abdominal strength.",
      tags: ["STOTT Certified", "Reformer Lead"],
      image: "coaches/fatima-noor.webp",
      imageAlt: "Portrait of Coach Fatima Noor, Pilates master",
    },
    {
      name: "Hira Farooq",
      badge: "Yoga & Mobility",
      role: "Mobility & Restorative Yoga Guide",
      bio: "RYT-500 certified. Blends gentle restorative asanas with nervous-system down-regulation techniques.",
      tags: ["RYT-500", "Fascial Release"],
      image: "coaches/hira-farooq.webp",
      imageAlt: "Portrait of Coach Hira Farooq, yoga instructor",
    },
    {
      name: "Mahnoor Tariq",
      badge: "S&C Coach",
      role: "Senior Strength & Conditioning",
      bio: "ISSA Master Trainer specialized in female bone density preservation and progressive overload protocols.",
      tags: ["ISSA Master", "Bone Density"],
      image: "coaches/mahnoor-tariq.webp",
      imageAlt: "Portrait of Coach Mahnoor Tariq, strength coach",
    },
  ],
};

// Content of the free consultation banner.
export const homeConsult = {
  // Banner tag.
  tag: "Zero Commitment Opportunity",
  // Banner title.
  title: "Start with a free consult.",
  // Highlighted phrase.
  highlight: "free consult.",
  // Banner description.
  description:
    "Complimentary 30-minute private consultation and InBody composition assessment with our head coach. Not the right fit? You owe nothing.",
  // Button label.
  ctaLabel: "Book Free Consult",
};

// Content of the testimonials section.
export const homeTestimonials = {
  // Section tag.
  tag: "Real women. Real results.",
  // Section title.
  title: "Inspiring journeys from our community.",
  // Highlighted phrase.
  highlight: "our community.",
  // Accessible labels of the carousel controls.
  controls: {
    // Name announced for the whole carousel region.
    carouselLabel: "Member stories",
    // Label of the button that shows the previous story.
    previousLabel: "Show previous story",
    // Label of the button that shows the next story.
    nextLabel: "Show next story",
    // Prefix of the label given to every picker dot and small portrait.
    showLabel: "Show story of",
    // Name announced for the group of picker dots.
    dotsLabel: "Choose a story",
  },
  // Member stories; the carousel layout is built for exactly six entries, each with a portrait stored in src/assets/images/testimonials.
  items: [
    {
      result: "Lost 8 kg in 3 months",
      quote:
        "The absolute privacy and female-only atmosphere gave me the confidence to finally lift weights. I never felt judged, only lifted up by Coach Ayla and fellow members.",
      name: "Hina R.",
      meta: "Member since Jan 2024",
      image: "testimonials/hina-r.webp",
      imageAlt: "Portrait of Hina R., SMARTGYM member",
    },
    {
      result: "Reduced back pain",
      quote:
        "As a busy doctor, the structured 45-minute sessions transformed my daily stamina. The clean facilities and sauna are my evening ritual to decompress.",
      name: "Dr. Saman K.",
      meta: "Cardiologist & Member",
      image: "testimonials/dr-saman-k.webp",
      imageAlt: "Portrait of Dr. Saman K., SMARTGYM member",
    },
    {
      result: "Postpartum recovery",
      quote:
        "Coach Maya tailored every workout to my core rehab after my second C-section. Truly a life-changing, supportive haven that rebuilt my posture from scratch.",
      name: "Anum B.",
      meta: "Member since 2023",
      image: "testimonials/anum-b.webp",
      imageAlt: "Portrait of Anum B., SMARTGYM member",
    },
    {
      result: "Stronger every week",
      quote:
        "I walked in nervous and walked out proud. Coach Zara's HIIT classes made me love training, and nobody ever made me feel watched.",
      name: "Mariam S.",
      meta: "Member since Mar 2024",
      image: "testimonials/mariam-s.webp",
      imageAlt: "Portrait of Mariam S., SMARTGYM member",
    },
    {
      result: "Better posture",
      quote:
        "Long hours at a desk had ruined my back. Coach Fatima's Pilates sessions fixed my posture, and the studio feels calm and completely private.",
      name: "Areeba T.",
      meta: "Software Engineer & Member",
      image: "testimonials/areeba-t.webp",
      imageAlt: "Portrait of Areeba T., SMARTGYM member",
    },
    {
      result: "First pull-up",
      quote:
        "Coach Mahnoor taught me progressive overload step by step. Six months in, I finished my first pull-up and I have not stopped smiling since.",
      name: "Sadia M.",
      meta: "Member since 2024",
      image: "testimonials/sadia-m.webp",
      imageAlt: "Portrait of Sadia M., SMARTGYM member",
    },
  ],
};

// Content of the pricing preview.
export const homePricing = {
  // Section tag.
  tag: "Find your plan",
  // Section title.
  title: "Transparent pricing. No hidden fees.",
  // Highlighted phrase.
  highlight: "No hidden fees.",
  // Section description.
  subtitle:
    "Select an inclusive tier designed to elevate your strength with zero lock-in contracts.",
  // Number of plan cards shown on the home page.
  visiblePlans: 3,
  // Label of the button that opens the full list of plans.
  viewAllLabel: "View all plans",
  // Address of the plans section on the membership page.
  viewAllTo: ANCHORS.MEMBERSHIP_PLANS,
};

// Content of the studio gallery.
export const homeGallery = {
  // Section tag.
  tag: "Our Sanctuary",
  // Section title.
  title: "Inside our private studio.",
  // Highlighted phrase.
  highlight: "private studio.",
  // Section description.
  subtitle:
    "Take a glance inside our bespoke, temperature-controlled, fully private fitness environment.",
  // Gallery photographs.
  items: [
    {
      src: "home/gallery-machine-floor.webp",
      alt: "Gold-framed strength machines lining the main gym floor under linear ceiling lights",
    },
    {
      src: "home/gallery-free-weights.webp",
      alt: "Free weight area with dumbbell racks, barbell stands and a gold bench press station",
    },
    {
      src: "home/gallery-treadmills.webp",
      alt: "Row of treadmills beside sunlit windows in the cardio zone",
    },
    {
      src: "home/gallery-cardio-zone.webp",
      alt: "Cardio zone with treadmills and cross trainers behind a planter of green plants",
    },
    {
      src: "home/gallery-olympic-plates.webp",
      alt: "Colour-coded competition weight plates beside a gold power rack",
    },
    {
      src: "home/gallery-outdoor-court.webp",
      alt: "SMARTGYM outdoor turf court glowing under a sunset sky",
    },
  ],
};
