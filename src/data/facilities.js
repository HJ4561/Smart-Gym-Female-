// Import icons used by the facilities page content.
import {
  MdSpa,
  MdVisibilityOff,
  MdFingerprint,
  MdAir,
  MdHistoryEdu,
  MdShield,
  MdGroupRemove,
  MdSelfImprovement,
  MdSchedule,
  MdViewQuilt,
  MdFitnessCenter,
  MdDirectionsRun,
  MdGraphicEq,
  MdDry,
  MdShower,
  MdAirlineSeatReclineExtra,
  MdLocalCafe,
  MdPrecisionManufacturing,
  MdDiversity1,
  MdCleanHands,
  MdVideocamOff,
  MdDryCleaning,
  MdNoPhotography,
  MdVisibility,
} from "react-icons/md";

// Hero content of the facilities page.
export const facilitiesHero = {
  // Tag above the headline.
  tag: "About & Facilities",
  // Tag icon.
  tagIcon: MdSpa,
  // Headline.
  title: "Built for women. Designed to perform.",
  // Highlighted phrase.
  highlight: "Designed to perform.",
  // Supporting paragraph.
  description:
    "A bespoke 100% private, temperature-controlled fitness sanctuary engineered exclusively for female physiological strength, psychological comfort, and holistic well-being.",
  // Trust pills.
  pills: [
    { icon: MdVisibilityOff, label: "100% Zero Prying Eyes" },
    { icon: MdFingerprint, label: "Biometric Female Access Only" },
    { icon: MdAir, label: "Hospital-Grade Air Filtration" },
  ],
  // Hero photograph.
  image: "home/gallery-free-weights.webp",
  // Focal point of the photo inside the hero frame, so the main subject is never cut off.
  imageClass: "object-[50%_40%]",
  // Hero photograph description.
  imageAlt:
    "Free-weights area with dumbbell racks, benches and mirrors on the SMARTGYM floor",
  // Overlay label.
  overlayTitle: "An-Nuzha Studio Open",
  // Overlay caption.
  overlayCaption: "Al Kharj, Saudi Arabia",
};

// Content of the story section.
export const facilitiesStory = {
  // Section tag.
  tag: "Our story",
  // Section tag icon.
  tagIcon: MdHistoryEdu,
  // Headline.
  title: "Why we built SmartGym.",
  // Highlighted phrase.
  highlight: "SmartGym.",
  // Story photograph.
  image: "about/story.webp",
  // Story photograph description.
  imageAlt:
    "Modern gym floor with dumbbell racks, treadmills, stability balls and a sprint track",
  // Floating card on the photograph.
  badgeTitle: "Established 2021",
  // Floating card text.
  badgeText: "Over 1,200 women empowered to lift heavy and live pain-free.",
  // Story paragraphs.
  paragraphs: [
    'For too long, women in Saudi Arabia faced compromises: co-ed gyms with uncomfortable gazes, overcrowded "ladies hours" slotted at inconvenient afternoon timings, or poorly equipped basements offering little more than pink cardio machines. We believed that women deserved far better.',
    "SMARTGYM was intentionally founded in An-Nuzha, Al Kharj as an unapologetic, sanctuary-first environment. We designed a pristine architectural space where women can unroll their prayer mats, train in sports bras or workout abayas, master proper barbell biomechanics, and experience a world-class holistic wellness standard without reservation.",
  ],
};

// Content of the "why women-only" section.
export const facilitiesWhy = {
  // Section tag.
  tag: "Why women-only",
  // Section tag icon.
  tagIcon: MdShield,
  // Headline.
  title: "Uncompromised sanctuary for your peace of mind.",
  // Highlighted phrase.
  highlight: "peace of mind.",
  // Four reassurance cards.
  items: [
    {
      icon: MdShield,
      title: "Complete Privacy",
      text: "Double-glazed frosted architectural smart-glass, zero street-level visibility, and a secluded underground car park elevator straight into reception.",
      label: "Verified Discretion",
    },
    {
      icon: MdGroupRemove,
      title: "No Male Staff or Visitors",
      text: "A 100% all-female crew. Certified trainers, physical therapists, housekeeping, operations managers, and electrical technical support are strictly female.",
      label: "100% Female Operated",
    },
    {
      icon: MdSelfImprovement,
      title: "No-Judgment Environment",
      text: "A warm, body-positive sanctuary. Whether lifting in an abaya, workout hijab, or sports tank, every member is celebrated and completely at ease.",
      label: "Safe Sisterhood",
    },
    {
      icon: MdSchedule,
      title: "Safe Timings for Everyone",
      text: "Open seven days a week with late evening hours. No restrictive time slots; train before morning rounds, during school hours, or after work.",
      label: "Open 7 Days a Week",
    },
  ],
};

// Content of the zones section.
export const facilitiesZones = {
  // Section tag.
  tag: "What's inside",
  // Section tag icon.
  tagIcon: MdViewQuilt,
  // Headline.
  title: "8 Dedicated zones engineered for focus and recovery.",
  // Highlighted phrase.
  highlight: "focus and recovery.",
  // Headline used when the facilities come from the API.
  liveTitle: "Explore the facilities of our studio.",
  // Highlighted phrase of the live headline.
  liveHighlight: "facilities",
  // Text shown while the facilities are loading.
  loading: "Loading facilities...",
  // Screen reader label of the map pin that precedes the location on a live facility card.
  locationLabel: "Location",
  // Filter options.
  filters: [
    { id: "all", label: "All Zones" },
    { id: "training", label: "Training" },
    { id: "recovery", label: "Recovery & Spa" },
  ],
  // Zone cards.
  items: [
    {
      id: "strength",
      category: "training",
      number: "01",
      title: "Strength Zone",
      text: "Custom Olympic barbells, calibrated bumper plates, ergonomic dumbells up to 35kg, and pelvic-friendly hip thrust stations.",
      tag: "Female Anthropometrics",
      icon: MdFitnessCenter,
      image: "about/zone-strength.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_30%]",
      alt: "Pilates reformer with tower frame on a warm wooden studio floor",
    },
    {
      id: "cardio",
      category: "training",
      number: "02",
      title: "Cardio Zone",
      text: "Low-impact Woodway treadmills, Concept2 rowers, ski-ergs, and elliptical trainers with personal biometric displays.",
      tag: "Low Joint Impact",
      icon: MdDirectionsRun,
      image: "about/zone-cardio.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_50%]",
      alt: "Concept2 rowers and ski-ergs beside a weights shelf",
    },
    {
      id: "studio",
      category: "training",
      number: "03",
      title: "Group Class Studio",
      text: "Sprung hardwood aerobic flooring, ambient dimmable lighting, and acoustic surround sound for high-energy sessions.",
      tag: "Acoustic Absorptive",
      icon: MdGraphicEq,
      image: "about/zone-studio.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_35%]",
      alt: "Two girls practising gymnastics on a sunlit sprung hardwood floor",
    },
    {
      id: "yoga",
      category: "training",
      number: "04",
      title: "Yoga & Stretch Room",
      text: "Calming warm-toned zen sanctuary with cork mats, bolsters, wall ropes, and medical-grade aromatherapy diffusers.",
      tag: "Mindful Alignment",
      icon: MdSelfImprovement,
      image: "about/zone-yoga.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_15%]",
      alt: "Women stretching on mats in a wood-panelled group class",
    },
    {
      id: "changing",
      category: "recovery",
      number: "05",
      title: "Private Changing Rooms",
      text: "Individual lockable dressing cubicles, premium Dyson hair styling stations, and organic body products for complete seclusion.",
      tag: "Dyson Hair Suites",
      icon: MdDry,
      image: "about/zone-changing.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_0%]",
      alt: "Woman choosing an outfit at a row of private yellow lockers",
    },
    {
      id: "spa",
      category: "recovery",
      number: "06",
      title: "Showers & Spa",
      text: "Rainfall shower heads, eucalyptus steam room, plush organic Egyptian cotton towel service, and keypad lockers.",
      tag: "Eucalyptus Steam",
      icon: MdShower,
      image: "about/zone-spa.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_0%]",
      alt: "Woman relaxing with a towel after a workout",
    },
    {
      id: "recovery",
      category: "recovery",
      number: "07",
      title: "Recovery & Relaxation",
      text: "Normatec pneumatic compression boots, percussion therapy guns, infrared sauna, and quiet herbal tea lounge.",
      tag: "Infrared & Therapy",
      icon: MdAirlineSeatReclineExtra,
      image: "about/zone-recovery.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_65%]",
      alt: "Woman stretching her legs on a mat by a bright window",
    },
    {
      id: "juice",
      category: "recovery",
      number: "08",
      title: "Juice Bar & Fuel Station",
      text: "Fresh cold-pressed green juices, plant & grass-fed whey protein shakes, electrolyte coolers, and artisanal espresso.",
      tag: "Clean Nutrition",
      icon: MdLocalCafe,
      image: "about/zone-juice.webp",
      // Focal point of the photo inside the card crop, so faces and key objects are not cut off.
      imageClass: "object-[50%_15%]",
      alt: "Juice bar counter with a fresh orange juice dispenser and healthy snacks",
    },
  ],
};

// Content of the equipment section.
export const facilitiesEquipment = {
  // Section tag.
  tag: "Engineering",
  // Section tag icon.
  tagIcon: MdPrecisionManufacturing,
  // Headline.
  title: "World-Class Equipment. Zero Compromise.",
  // Highlighted phrase.
  highlight: "Zero Compromise.",
  // Intro paragraph.
  text: "Generic gyms buy equipment built for male proportions. SMARTGYM curates machines with tailored angles, narrower grips, and hip support to protect your joints while you progress.",
  // Photograph.
  image: "about/equipment.webp",
  // Photograph description.
  imageAlt:
    "Strength machines, plate-loaded benches and dumbbell racks on the gym floor",
  // Label on the photograph.
  imageBadge: "Calibrated for Female Biomechanics",
  // Check list.
  points: [
    "Custom-calibrated resistance stacks suited to female hip, knee, and shoulder biomechanics.",
    "Padded hip-thrust benches and glute-specific machines with non-slip lumbar bracing.",
    "InBody 570 body-composition scanners synced to our app.",
  ],
};

// Content of the team section.
export const facilitiesTeam = {
  // Section tag.
  tag: "Our team",
  // Section tag icon.
  tagIcon: MdDiversity1,
  // Headline.
  title: "Led by our certified female specialists.",
  // Highlighted phrase.
  highlight: "certified female specialists.",
  // Supporting text.
  subtitle:
    "Our coaches hold premier global credentials (CSCS, ACE, ISSA, STOTT Pilates) and specialize in women's physiology, pre/post-natal recovery, and endocrine wellness.",
  // Text shown while the coaches are loading.
  loadingLabel: "Loading our team...",
  // Label of each booking button.
  ctaLabel: "Book Consultation",
  // Accessible labels of the circular carousel controls.
  controls: {
    // Name announced for the whole carousel region.
    carouselLabel: "Our team",
    // Label of the button that rotates to the previous coach.
    previousLabel: "Show previous coach",
    // Label of the button that rotates to the next coach.
    nextLabel: "Show next coach",
    // Prefix of the label given to every coach picker dot and side figure.
    showLabel: "Show coach",
    // Name announced for the group of picker dots.
    dotsLabel: "Choose a coach",
  },
  // Six coaches shown on the carousel; each image is a transparent cutout stored in src/assets/images/coaches.
  items: [
    {
      name: "Coach Ayla Malik",
      badge: "Head Coach",
      role: "Head Coach & Biomechanics Specialist",
      bio: "Former national athlete with CSCS & MSc Sports Science. 9+ years optimizing female kinetic chains.",
      tags: ["CSCS Certified", "Barbell Master"],
      image: "coaches/ayla-malik.webp",
      imageAlt: "Portrait of Coach Ayla Malik, head coach",
    },
    {
      name: "Coach Zara Siddiqui",
      badge: "HIIT Coach",
      role: "Functional HIIT & Strength Coach",
      bio: "ACE Certified Personal Trainer specializing in metabolic conditioning and stamina development.",
      tags: ["ACE - CPT", "Cardio Conditioning"],
      image: "coaches/zara-siddiqui.webp",
      imageAlt: "Portrait of Coach Zara Siddiqui, HIIT coach",
    },
    {
      name: "Coach Maya Khan",
      badge: "Pre/Post Natal",
      role: "Pelvic Floor & Natal Specialist",
      bio: "Certified Diastasis Recti and post-partum rehabilitation practitioner with 7 years clinical guidance.",
      tags: ["Prenatal Dip.", "Pelvic Health"],
      image: "coaches/maya-khan.webp",
      imageAlt: "Portrait of Coach Maya Khan, pelvic floor specialist",
    },
    {
      name: "Coach Fatima Noor",
      badge: "Pilates",
      role: "STOTT Pilates & Core Master",
      bio: "International STOTT Pilates instructor focusing on spinal decompression, posture, and deep abdominal strength.",
      tags: ["STOTT Certified", "Reformer Lead"],
      image: "coaches/fatima-noor.webp",
      imageAlt: "Portrait of Coach Fatima Noor, Pilates master",
    },
    {
      name: "Coach Hira Farooq",
      badge: "Yoga & Mobility",
      role: "Mobility & Restorative Yoga Guide",
      bio: "RYT-500 certified. Blends gentle restorative asanas with nervous-system down-regulation techniques.",
      tags: ["RYT-500", "Fascial Release"],
      image: "coaches/hira-farooq.webp",
      imageAlt: "Portrait of Coach Hira Farooq, yoga instructor",
    },
    {
      name: "Coach Mahnoor Tariq",
      badge: "S&C Coach",
      role: "Senior Strength & Conditioning",
      bio: "ISSA Master Trainer specialized in female bone density preservation and progressive overload protocols.",
      tags: ["ISSA Master", "Bone Density"],
      image: "coaches/mahnoor-tariq.webp",
      imageAlt: "Portrait of Coach Mahnoor Tariq, strength coach",
    },
  ],
};

// Content of the hygiene section.
export const facilitiesHygiene = {
  // Section tag.
  tag: "Safety & Hygiene Protocols",
  // Section tag icon.
  tagIcon: MdCleanHands,
  // Headline.
  title: "Clinical standards of sanitation and discretion.",
  // Highlighted phrase.
  highlight: "sanitation and discretion.",
  // Four protocol cards.
  items: [
    {
      icon: MdCleanHands,
      title: "Daily Sanitization",
      description:
        "Hospital-grade fogging disinfection every 2 hours and UV-C wand sterilization applied across all high-touch surfaces.",
      footer: "2-Hour Continuous Cycle",
    },
    {
      icon: MdVideocamOff,
      title: "Strict CCTV Discretion",
      description:
        "Surveillance cameras are strictly confined to exterior gates and reception. Zero cameras on workout floors, studios, or locker areas.",
      footer: "Guaranteed Unmonitored Floors",
    },
    {
      icon: MdDryCleaning,
      title: "Sanitized Fresh Equipment",
      description:
        "Individual antimicrobial microfibre towels provided at reception, with sealed medical-grade wipe stations spaced every 3 meters.",
      footer: "Medical-Grade Consumables",
    },
    {
      icon: MdNoPhotography,
      title: "Zero-Photo Privacy Policy",
      description:
        "Strictly enforced no-camera rule on active training floors. Member anonymity is fiercely guarded by all management staff.",
      footer: "Total Member Anonymity",
    },
  ],
};

// Content of the closing call to action.
export const facilitiesCta = {
  // Banner tag.
  tag: "Complimentary Guided Tour",
  // Banner tag icon.
  tagIcon: MdVisibility,
  // Banner headline.
  title: "Come see it yourself.",
  // Highlighted phrase.
  highlight: "yourself.",
  // Banner description.
  description:
    "Experience our private sanctuary in person with a guided 15-minute walkthrough and tea consultation with our head coaching team.",
  // Button label.
  ctaLabel: "Book a Visit",
};
