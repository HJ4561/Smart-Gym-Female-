// Import icons used by the services page content.
import {
  MdVerifiedUser,
  MdGroups,
  MdMonitorHeart,
  MdLocalFireDepartment,
  MdFitnessCenter,
  MdSelfImprovement,
  MdWorkspacePremium,
  MdRestaurant,
  MdLock,
  MdCalendarToday,
  MdSportsGymnastics,
} from "react-icons/md";

// Hero content of the services page.
export const servicesHero = {
  // Tag above the headline.
  tag: "Services & Programs",
  // Tag icon.
  tagIcon: MdSportsGymnastics,
  // Headline.
  title: "Train your way.",
  // Highlighted phrase.
  highlight: "your way.",
  // Supporting paragraph.
  description:
    "From clinical fat loss protocols and barbell strength mastery to restorative mindful movement and bespoke 1-on-1 female coaching. Expertly programmed for female physiology and endocrine balance.",
  // Trust pills.
  pills: [
    { icon: MdVerifiedUser, label: "Female-Certified Coaches" },
    { icon: MdGroups, label: "Intimate Class Sizes (Max 12)" },
    { icon: MdMonitorHeart, label: "Biometric InBody Tracking" },
  ],
  // Hero photograph.
  image: "services/olympic-lifting.webp",
  // Focal point of the photo inside the hero frame, so the main subject is never cut off.
  imageClass: "object-[50%_25%]",
  // Hero photograph description.
  imageAlt:
    "Woman performing a barbell squat during an Olympic lifting session",
  // Rating card label.
  ratingLabel: "Community Rating",
  // Rating card value.
  ratingValue: "4.97 / 5.0",
  // Rating card caption.
  ratingCaption: "(1,240+ reviews)",
};

// Content of the programs explorer.
export const servicesPrograms = {
  // Search field placeholder.
  searchPlaceholder: "Search classes, coaches, goals...",
  // Message shown when no program matches the filters.
  emptyMessage:
    "No programs match your search. Try a different keyword or category.",
  // Category filters (the "all" entry shows every program).
  filters: [
    { id: "all", label: "All Programs" },
    { id: "weight-loss", label: "Weight Loss & Metabolic" },
    { id: "strength", label: "Strength & Conditioning" },
    { id: "cardio", label: "Cardio Endurance" },
    { id: "yoga-pilates", label: "Yoga & Pilates" },
    { id: "dance", label: "Dance & Rhythm" },
    { id: "personal", label: "Personal Training" },
  ],
  // Program cards.
  items: [
    {
      id: "metabolic",
      category: "weight-loss",
      badge: "Weight Loss",
      duration: "45 Min",
      title: "Metabolic Fat Burn",
      level: "All Levels",
      description:
        "High-energy circuit conditioning formulated to optimize EPOC and metabolic efficiency without cortisol spikes.",
      coach: "Zara Siddiqui",
      coachRole: "Coach",
      image: "services/metabolic-fat-burn.webp",
      alt: "Woman in a white sports top swinging heavy battle ropes with fierce focus",
    },
    {
      id: "barbell",
      category: "strength",
      badge: "Featured • Favorite",
      duration: "55 Min",
      title: "Barbell & Functional Strength",
      level: "Intermediate",
      description:
        "Master compound lifts, deadlifts, and hip thrusts with biomechanically safe feminine ergonomics and bone-density loading.",
      coach: "Ayla Malik",
      coachRole: "Lead Coach",
      image: "services/barbell-strength.webp",
      alt: "Woman in sportswear setting up for a barbell deadlift in an industrial gym",
      featured: true,
    },
    {
      id: "reformer",
      category: "yoga-pilates",
      badge: "Pilates & Core",
      duration: "50 Min",
      title: "STOTT Reformer & Mat",
      level: "Beg-Int",
      description:
        "Deep core activation, pelvic floor stabilization, and postural lengthening using precision gentle resistance.",
      coach: "Fatima Noor",
      coachRole: "Coach",
      image: "services/reformer-pilates.webp",
      alt: "Three women stretching sideways over arc barrels in a bright Pilates studio",
    },
    {
      id: "hiit",
      category: "cardio",
      badge: "Cardio Surge",
      duration: "40 Min",
      title: "HIIT Cardio Surge",
      level: "Advanced",
      description:
        "Low-impact, high-intensity intervals leveraging curved treadmills and Concept2 rowers to protect knees and joints.",
      coach: "Zara Siddiqui",
      coachRole: "Coach",
      image: "services/hiit-cardio.webp",
      alt: "Athletic woman driving battle ropes against a white brick wall",
    },
    {
      id: "vinyasa",
      category: "yoga-pilates",
      badge: "Mindful Flow",
      duration: "60 Min",
      title: "Vinyasa & Mobility Flow",
      level: "All Levels",
      description:
        "Restorative heat, fascial decompression, and mindful breathwork designed for autonomic nervous system recovery.",
      coach: "Hira Farooq",
      coachRole: "Coach",
      image: "services/vinyasa-flow.webp",
      alt: "Woman in white leggings and a teal top holding a seated backbend pose on a yoga mat",
    },
    {
      id: "zumba",
      category: "dance",
      badge: "Dance & Rhythm",
      duration: "50 Min",
      title: "Zumba & Afro-Latin Dance",
      level: "Beginner",
      description:
        "Uplifting, calorie-burning cardio dance choreography set to energizing rhythm in a 100% private, unjudged studio.",
      coach: "Zoya Qureshi",
      coachRole: "Coach",
      image: "services/zumba-dance.webp",
      alt: "Instructor and women following a dance workout in a bright studio",
    },
    {
      id: "prenatal",
      category: "personal",
      badge: "Maternal Health",
      duration: "45 Min",
      title: "Prenatal & Postnatal Core",
      level: "Specialized",
      description:
        "Certified diastasis recti recovery, pelvic floor rehabilitation, and gentle pregnancy mobility guided by women’s health specialists.",
      coach: "Maya Khan",
      coachRole: "Coach",
      image: "services/prenatal-core.webp",
      alt: "Woman in a black hijab and activewear stretching her leg in soft low light",
    },
    {
      id: "glute",
      category: "strength",
      badge: "Hypertrophy",
      duration: "45 Min",
      title: "Glute & Hamstring Sculpt",
      level: "Intermediate",
      description:
        "Targeted lower body hypertrophy using specialized angled machines, hip thrusts, and banded progressions.",
      coach: "Ayla Malik",
      coachRole: "Coach",
      image: "services/glute-sculpt.webp",
      alt: "Woman stepping onto a wooden box while holding a dumbbell",
    },
    {
      id: "olympic",
      category: "strength",
      badge: "Technical Strength",
      duration: "60 Min",
      title: "Olympic Lifting Fundamentals",
      level: "Int-Adv",
      description:
        "Technical bar path mechanics, clean & jerk, and snatch regressions in a dedicated secluded lifting platform setting.",
      coach: "Mahnoor Tariq",
      coachRole: "Coach",
      image: "services/olympic-lifting.webp",
      alt: "Woman in a barbell back squat with a loaded bar across her shoulders",
    },
  ],
};

// Content of the weekly schedule.
export const servicesSchedule = {
  // Section tag.
  tag: "Weekly schedule",
  // Headline.
  title: "Reserve your spot on the floor.",
  // Highlighted phrase.
  highlight: "your spot",
  // Supporting text.
  subtitle:
    "Filtered by time of day and training focus. Intimate studio classes capped at 12 members to ensure personalized form correction.",
  // Day tabs (Friday is the weekly rest day).
  days: [
    { id: "mon", label: "Mon" },
    { id: "tue", label: "Tue" },
    { id: "wed", label: "Wed" },
    { id: "thu", label: "Thu" },
    { id: "fri", label: "Fri", rest: true },
    { id: "sat", label: "Sat" },
    { id: "sun", label: "Sun" },
  ],
  // Day selected when the page loads.
  defaultDay: "tue",
  // Message shown on the rest day.
  restMessage: "Rest Day (Spa Open) — group classes resume on Saturday.",
  // Message shown when the filters hide every class.
  emptyMessage: "No classes in this time window. Try another time of day.",
  // Time of day filters.
  periods: [
    { id: "all", label: "All Times" },
    { id: "morning", label: "Morning (6:00 - 11:00 AM)" },
    { id: "afternoon", label: "Afternoon (11:00 AM - 4:00 PM)" },
    { id: "evening", label: "Evening (4:00 - 9:00 PM)" },
  ],
  // Table column headings.
  columns: [
    "Time",
    "Class Name",
    "Coach",
    "Focus & Level",
    "Capacity / Spots",
    "Action",
  ],
  // Weekly classes; "spots" of 0 means the class is full.
  classes: [
    {
      id: "sunrise",
      time: "06:30 AM – 07:15 AM",
      period: "morning",
      name: "Sunrise Vinyasa Flow",
      coach: "Coach Hira Farooq",
      focus: "Mobility • All Levels",
      spots: 3,
      days: ["mon", "tue", "wed", "thu", "sat", "sun"],
    },
    {
      id: "foundations",
      time: "08:00 AM – 08:55 AM",
      period: "morning",
      name: "Barbell Strength Foundations",
      coach: "Coach Ayla Malik",
      focus: "Strength • Intermediate",
      spots: 2,
      days: ["mon", "tue", "wed", "thu", "sat", "sun"],
    },
    {
      id: "burn",
      time: "10:00 AM – 10:45 AM",
      period: "morning",
      name: "Metabolic Fat Burn",
      coach: "Coach Zara Siddiqui",
      focus: "HIIT • All Levels",
      spots: 5,
      days: ["mon", "tue", "wed", "thu", "sat"],
    },
    {
      id: "reformer",
      time: "11:30 AM – 12:20 PM",
      period: "afternoon",
      name: "Reformer Pilates Core",
      coach: "Coach Fatima Noor",
      focus: "Core/Pelvic • Beginner",
      spots: 0,
      days: ["tue", "thu", "sat", "sun"],
    },
    {
      id: "glute",
      time: "04:30 PM – 05:20 PM",
      period: "evening",
      name: "Glute & Hamstring Sculpt",
      coach: "Coach Ayla Malik",
      focus: "Hypertrophy • Intermediate",
      spots: 4,
      days: ["mon", "tue", "wed", "thu", "sat", "sun"],
    },
    {
      id: "zumba",
      time: "06:00 PM – 06:50 PM",
      period: "evening",
      name: "Zumba Dance Cardio",
      coach: "Coach Zoya Qureshi",
      focus: "Dance • All Levels",
      spots: 6,
      days: ["mon", "tue", "wed", "sat", "sun"],
    },
    {
      id: "surge",
      time: "07:30 PM – 08:15 PM",
      period: "evening",
      name: "HIIT Cardio Surge",
      coach: "Coach Zara Siddiqui",
      focus: "Conditioning • Advanced",
      spots: 1,
      days: ["mon", "tue", "wed", "thu", "sat"],
    },
  ],
};

// Content of the goal matchmaking section.
export const servicesGoals = {
  // Section tag.
  tag: "Goal matchmaking",
  // Headline.
  title: "Find your perfect training rhythm.",
  // Highlighted phrase.
  highlight: "training rhythm.",
  // Supporting text.
  subtitle:
    "Structured trajectories configured around what your physiology specifically requires today.",
  // Goal cards.
  items: [
    {
      icon: MdLocalFireDepartment,
      title: "I want to lose weight & build stamina",
      text: "High-calorie burn with metabolic conditioning, built to melt fat without chronic cortisol spikes.",
      pairing: "Metabolic Fat Burn + HIIT Cardio",
      linkLabel: "Explore Weight Loss Plan",
      filter: "weight-loss",
    },
    {
      icon: MdFitnessCenter,
      title: "I want to sculpt muscle & build bone density",
      text: "Progressive barbell and resistance training engineered for lasting bone density and posture.",
      pairing: "Barbell Strength + Glute Sculpt",
      linkLabel: "Explore Strength Plan",
      filter: "strength",
    },
    {
      icon: MdSelfImprovement,
      title: "I want to de-stress, tone & stay flexible",
      text: "Low-impact lengthening, core work and deep release to calm your nervous system.",
      pairing: "STOTT Pilates + Vinyasa Mobility",
      linkLabel: "Explore Mindful Movement",
      filter: "yoga-pilates",
    },
  ],
};

// Content of the personal training section.
export const servicesPersonalTraining = {
  // Section tag.
  tag: "1-on-1 Dedicated Coaching",
  // Tag icon.
  tagIcon: MdWorkspacePremium,
  // Headline.
  title: "Accelerate with tailored female personal training.",
  // Highlighted phrase.
  highlight: "tailored female personal training.",
  // Supporting paragraph.
  text: "Work directly with our leading female sports scientists and nutritionists. Every program is customized around your menstrual cycle phases, body composition goals, and daily schedule.",
  // Photograph.
  image: "services/personal-training.webp",
  // Photograph description.
  imageAlt:
    "Woman in a hijab standing beside a cable machine, ready for a personal training session",
  // Benefit list.
  benefits: [
    {
      icon: MdMonitorHeart,
      title: "Biomarker & Hormonal-Synced Programming",
      text: "Workouts precisely adapted to follicular and luteal phases for peak energy and accelerated recovery.",
    },
    {
      icon: MdRestaurant,
      title: "Clinical Dietitian Guidance",
      text: "Customized dietary protocols addressing PCOS, insulin sensitivity, and high-protein satiety goals.",
    },
    {
      icon: MdLock,
      title: "Dedicated 100% Private PT Pods",
      text: "Zero distractions, zero onlookers, full equipment exclusivity during your private hours.",
    },
  ],
  // Primary button label.
  primaryLabel: "Ask About Personal Training",
  // Secondary button label.
  secondaryLabel: "Download PT Brochure",
  // Brochure file served from the public folder (add the PDF at public/downloads/pt-brochure.pdf).
  brochureHref: "/downloads/pt-brochure.pdf",
};

// Content of the closing call to action.
export const servicesCta = {
  // Banner tag icon.
  tagIcon: MdCalendarToday,
  // Banner headline.
  title: "Not sure where to start?",
  // Highlighted phrase.
  highlight: "start?",
  // Banner description.
  description:
    "Book a complimentary 30-minute fitness consultation and InBody 570 body composition assessment with our Head Coach. Completely pressure-free.",
  // Button label.
  ctaLabel: "Book Free Consult",
};
