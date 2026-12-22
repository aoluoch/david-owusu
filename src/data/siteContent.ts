import type { SiteContent } from "../types/content";

/**
 * The shape of the site content before the stored content loads. Page titles and
 * section headings carry a starting text, used until one is saved in the admin.
 */
export const emptySiteContent: SiteContent = {
  brand: {
    name: "",
    tagline: "",
  },
  nav: [],
  ctaButtons: {
    primary: { label: "", to: "/" },
    secondary: { label: "", to: "/" },
  },
  pageHeaders: {
    about: { title: "", description: "" },
    leadership: { title: "", description: "" },
    corporate: { title: "", description: "" },
    events: {
      title: "Live Encounters. Global Impact.",
      description:
        "Leadership summits, business forums, prayer conferences, and international tours — join us live.",
    },
    blog: {
      title: "Insights on Leadership & Purpose",
      description:
        "Articles, reflections, and teaching from Dr. David Owusu on leadership, faith, business, and building enduring impact.",
    },
    gallery: {
      title: "Moments of Impact",
      description:
        "Conferences, executive engagements, community outreach, and global tours — captured in a single collection.",
    },
    contact: {
      title: "Let's Start a Conversation",
      description:
        "Whether you'd like David to speak, coach, partner, or pray — we'd love to hear from you.",
    },
    invite: {
      title: "Invite David to Speak",
      description:
        "Share your event details and our team will respond with availability, requirements, and next steps.",
    },
    partner: {
      title: "Partner With Us",
      description:
        "Join a global movement advancing leadership, ministry, and community transformation. Let's explore how we can work together.",
    },
  },
  headings: {
    influence: {
      heading: "Spheres of Leadership & Impact",
      subheading:
        "Where David Owusu equips leaders, builds organizations, and transforms communities.",
    },
    organizations: {
      heading: "Institutions & Initiatives",
      subheading:
        "Organizations built to raise leaders, transform enterprises, and serve communities.",
    },
    upcomingEvents: {
      heading: "Join Us at an Upcoming Event",
      subheading:
        "Conferences, executive gatherings, and international tours where you can meet Dr. Owusu in person.",
    },
    testimonials: {
      heading: "What leaders are saying",
      subheading:
        "From executives, ministers, and public figures mentored and coached by Dr. Owusu.",
    },
    gallery: {
      heading: "Moments of Impact",
      subheading:
        "Conferences, executive engagements, community outreach, and international tours.",
    },
    biography: {
      heading: "The story so far",
      subheading:
        "",
    },
    values: {
      heading: "What guides his leadership",
      subheading:
        "",
    },
    awards: {
      heading: "Awards & honours",
      subheading:
        "",
    },
    philosophy: {
      heading: "Our leadership philosophy",
      subheading:
        "",
    },
    principles: {
      heading: "The anchors of enduring leadership",
      subheading:
        "",
    },
    programs: {
      heading: "Development programs & cohorts",
      subheading:
        "Structured pathways for individuals, teams, and organizations to grow in leadership.",
    },
    books: {
      heading: "Featured publications",
      subheading:
        "The frameworks, stories, and principles behind his leadership.",
    },
    speakingTopics: {
      heading: "Talks & keynotes",
      subheading:
        "Signature topics for conferences, executive retreats, and leadership summits.",
    },
    corporateBio: {
      heading: "Where ministry meets the marketplace",
      subheading:
        "",
    },
    services: {
      heading: "Consulting & coaching services",
      subheading:
        "Engagements designed to move leaders and organizations from ambition to enduring results.",
    },
    industries: {
      heading: "Industries served",
      subheading:
        "Many sectors, with a common thread of leadership, culture, and transformation.",
    },
    eventsUpcoming: {
      heading: "Upcoming events",
      subheading:
        "Leadership summits, executive workshops, and community initiatives.",
    },
    eventsPast: {
      heading: "Past gatherings",
      subheading:
        "Previous conferences, forums, and ministry gatherings from the event archive.",
    },
    contactOffice: {
      heading: "Our office",
      subheading:
        "We respond within 3 business days.",
    },
    contactForm: {
      heading: "Send us a message",
      subheading:
        "",
    },
    faqs: {
      heading: "Frequently asked questions",
      subheading:
        "",
    },
    inviteForm: {
      heading: "Tell us about your event",
      subheading:
        "",
    },
    partnerForm: {
      heading: "Let's build something together",
      subheading:
        "",
    },
  },
  hero: {
    headline: "",
    subheadline: "",
    primaryCta: { label: "", to: "/" },
    secondaryCta: { label: "", to: "/" },
    portraitUrl: "",
    portraitAlt: "",
  },
  stats: [],
  aboutPreview: {
    eyebrow: "",
    heading: "",
    body: "",
    imageUrl: "",
    imageAlt: "",
    ctaLabel: "",
    ctaTo: "/about",
  },
  influenceAreas: [],
  visionMission: {
    vision: { title: "", body: "" },
    mission: { title: "", body: "" },
  },
  organizations: [],
  events: [],
  testimonials: [],
  galleryPreview: [],
  finalCta: {
    heading: "",
    subtext: "",
    primaryCta: { label: "", to: "/" },
    secondaryCta: { label: "", to: "/" },
  },
  footer: {
    brand: "",
    tagline: "",
    columns: [],
    socialLinks: [],
    contact: {
      email: "",
      phone: "",
      address: "",
    },
    copyright: "",
  },
  legal: {
    privacy: {
      title: "",
      updatedAt: "",
      introduction: "",
      sections: [],
    },
    terms: {
      title: "",
      updatedAt: "",
      introduction: "",
      sections: [],
    },
  },
  about: {
    heroImage: "",
    biography: [],
    timeline: [],
    values: [],
    awards: [],
    quote: "",
  },
  leadership: {
    philosophy: "",
    principles: [],
    programs: [],
    books: [],
    speakingTopics: [],
  },
  corporate: {
    bio: "",
    services: [],
    industries: [],
    caseStudies: [],
  },
  contact: {
    email: "",
    phone: "",
    address: "",
    faqs: [],
  },
};
