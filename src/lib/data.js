export const eventData = {
  name: "THE MARKETPLACE MINISTERS' FORUM (TMMF)",
  theme: {
    main: "LIMITLESS",
    sub: "A Community for Marketplace Ministers",
    scripture: "Luke 1:37"
  },
  heroSubheading: "Join a growing network of believers transforming industries, careers, and businesses through faith, purpose, and professional excellence.",
  contact: {
    phone: "+234 814 344 2367",
    phone2: "+234 906 504 9121",
    email: "thewordimpactnetwork@gmail.com"
  },
  whatsappUrl: "https://chat.whatsapp.com/DOjbJ897JYO0m31p7uID4k?mode=gi_t"
};

export const devotionData = {
  table: "devotion_registrations",
  whatsappUrl: "https://chat.whatsapp.com/KNL1uPN2K4R4EYobzFzKDz?mode=gi_t",
};

export const webinarData = {
  title: "October Webinar",
  theme: "Marketplace Excellence",
  venue: "Google Meet",
  // Each webinar gets its own registrations table. See supabase/.
  table: "october_webinar_registrations",
  meetUrl: "https://meet.google.com/ust-rgyz-qvg",
  dateLabel: "Saturday, 31st October 2026",
  timeLabel: "11:00 AM",
  // West Africa Time (UTC+1). Used to build calendar links.
  startUtc: "2026-10-31T10:00:00Z",
  endUtc: "2026-10-31T11:00:00Z",
  speaker: {
    name: "Jude Oni",
    role: "Founder, The Marketplace Ministers' Forum (TMMF)",
  },
};

// Options for the end-of-year /feedback form.
export const feedbackData = {
  table: "feedback_2026",
  ratings: ["Needs work", "Okay", "Good", "Really good", "Life changing"],
  attended: ["LIMITLESS Forum (March)", "Monthly webinars", "Book and video review", "WhatsApp community"],
  impactAreas: ["My faith", "My career", "My business", "Leadership", "Confidence", "Purpose and clarity", "Prayer life", "New relationships"],
  favouriteParts: ["The teachings", "Guest speakers", "Prayer", "Networking", "Book and video review", "WhatsApp conversations", "Questions and answers", "The people"],
  // The first option is the default.
  shareOptions: ["No, keep it private", "Yes, without my name", "Yes, with my name"],
};

// Shared by the /join and /webinar forms so the options stay in sync.
export const referralOptions = [
  "From a Friend",
  "WhatsApp Status",
  "The TMMF Inaugural Event (March 2026)",
  "Instagram",
  "YouTube",
  "Facebook",
  "TikTok",
  "Other",
];

export const navLinks = [
  { name: "About", href: "#about" },
  { name: "Who Should Join", href: "#who-should-join" },
  { name: "Monthly Webinar", href: "/webinar" },
  { name: "LIMITLESS Highlights", href: "/gathering" },
];

export const audienceCards = [
  {
    title: "Corporate Professionals",
    desc: "Bankers, lawyers, engineers, and administrators seeking purpose-driven leadership.",
    image: "./corporate.png"
  },
  {
    title: "Entrepreneurs",
    desc: "Startup founders and business owners building sustainable enterprises.",
    image: "./entrepreneur.png"
  },
  {
    title: "Creatives",
    desc: "Designers, content creators, and influencers shaping culture.",
    image: "./creatives.png"
  },
  {
    title: "Skilled Artisans",
    desc: "Caterers, technicians, and professionals committed to excellence.",
    image: "./artisans.png"
  }
];
