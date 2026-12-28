import type {
  GendamMechanism,
  GendamTypeDetail,
  ComparisonRow,
  FAQItem,
} from "@/lib/gendam-data";

export interface SiteContent {
  meta: {
    homeTitle: string;
    brandTitle: string;
    brandSubtitle: string;
  };
  nav: {
    home: string;
    whatIsGendam: string;
    howItWorks: string;
    types: string;
    claims: string;
    comparison: string;
    psychology: string;
    articles: string;
    exploreContact: string;
    openMenuAria: string;
    closeMenuAria: string;
    switchLangAria: string;
  };
  hero: {
    badge: string;
    headingStart: string;
    headingHighlight: string;
    interpretationLabel: string;
    interpretationText: string;
    tagline: string;
    interpretationNote: string;
    primaryCta: string;
    secondaryCta: string;
    stat1Value: string;
    stat1Label: string;
    stat2Value: string;
    stat2Label: string;
    stat3Value: string;
    stat3Label: string;
    artCaption: string;
    artAlt: string;
  };
  whatIsGendam: {
    eyebrow: string;
    heading: string;
    leadPrefix: string;
    leadStrong: string;
    leadSuffix: string;
    boxLabel: string;
    boxText: string;
    boxNote: string;
    closingText: string;
    imageAlt: string;
    imageCaption: string;
    highlights: { title: string; text: string }[];
  };
  howItWorks: {
    eyebrow: string;
    heading: string;
    lead: string;
    disclaimerPill: string;
    items: GendamMechanism[];
  };
  types: {
    eyebrow: string;
    heading: string;
    lead: string;
    notePill: string;
    cardTag: string;
    learnMore: string;
    compareAll: string;
    modalBadge: string;
    modalTraditionalHeading: string;
    modalPsychologyHeading: string;
    modalNoteLabel: string;
    modalReadFull: string;
    modalClose: string;
    closeAria: string;
    detailBack: string;
    detailBannerNote: string;
    detailOverviewHeading: string;
    detailElementsHeading: string;
    detailPsychologyHeading: string;
    detailOthersHeading: string;
    indexEyebrow: string;
    indexLead: string;
    items: GendamTypeDetail[];
  };
  claims: {
    eyebrow: string;
    heading: string;
    lead: string;
    disclaimerLabel: string;
    disclaimerPrefix: string;
    disclaimerNot: string;
    disclaimerSuffix: string;
    claimBadge: string;
    items: string[];
  };
  comparison: {
    eyebrow: string;
    heading: string;
    lead: string;
    tableTitle: string;
    tableBadge: string;
    colGendam: string;
    colIndian: string;
    footnote: string;
    rows: ComparisonRow[];
  };
  science: {
    eyebrow: string;
    heading: string;
    lead: string;
    phenomena: { title: string; text: string }[];
    supportedHeading: string;
    supportedBullets: string[];
    unsupportedHeading: string;
    unsupportedBullets: string[];
  };
  blog: {
    eyebrow: string;
    heading: string;
    lead: string;
    pageEyebrow: string;
    pageHeading: string;
    pageLead: string;
    featuredBadge: string;
    readFull: string;
    readShort: string;
    allArticles: string;
    searchPlaceholder: string;
    searchAria: string;
    emptyPrefix: string;
    emptySuffix: string;
    allCategoryLabel: string;
    backToAll: string;
    educationalNotice: string;
    continueReading: string;
    readArticle: string;
    dateLocale: string;
  };
  faq: {
    eyebrow: string;
    heading: string;
    lead: string;
    items: FAQItem[];
  };
  contact: {
    eyebrow: string;
    heading: string;
    lead: string;
    emailLabel: string;
    focusLabel: string;
    focusValue: string;
    formHeading: string;
    nameLabel: string;
    namePlaceholder: string;
    emailFieldLabel: string;
    emailPlaceholder: string;
    topicLabel: string;
    topics: string[];
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    submittingButton: string;
    refLabel: string;
    errors: {
      nameInvalid: string;
      emailInvalid: string;
      messageInvalid: string;
      generic: string;
      network: string;
    };
    successMessage: string;
  };
  footer: {
    tagline: string;
    about: string;
    exploreHeading: string;
    typesHeading: string;
    contactHeading: string;
    focusNote: string;
    copyright: string;
    privacy: string;
    terms: string;
    disclaimer: string;
  };
  legal: {
    eyebrow: string;
    transparencyEyebrow: string;
    lastUpdated: string;
    privacyTitle: string;
    privacyParagraphs: string[];
    privacyContactPrefix: string;
    termsTitle: string;
    termsParagraphs: string[];
    disclaimerTitle: string;
    disclaimerParagraphs: string[];
  };
  notFound: {
    eyebrow: string;
    description: string;
    backHome: string;
    typesLink: string;
    articlesLink: string;
  };
  errorPage: {
    eyebrow: string;
    heading: string;
    description: string;
    tryAgain: string;
    backHome: string;
  };
  backToTopAria: string;
}

export const EN_CONTENT: SiteContent = {
  meta: {
    homeTitle: "GENDAM — Discover the Mysteries of Ilmu Gendam",
    brandTitle: "GENDAM",
    brandSubtitle: "Ilmu Gendam",
  },
  nav: {
    home: "Home",
    whatIsGendam: "What Is Gendam",
    howItWorks: "How It Works",
    types: "Types",
    claims: "Claims",
    comparison: "Comparison",
    psychology: "Psychology",
    articles: "Articles",
    exploreContact: "Explore & Contact",
    openMenuAria: "Open navigation menu",
    closeMenuAria: "Close navigation menu",
    switchLangAria: "Select language",
  },
  hero: {
    badge: "GENDAM · Indonesian Mysticism & Psychology",
    headingStart: "Discover the Mysteries of",
    headingHighlight: "Ilmu Gendam",
    interpretationLabel: "Loose Conceptual Interpretation:",
    interpretationText: "The Art of Fascination, Suggestion, and Focused Consciousness",
    tagline:
      "Explore Traditional Indonesian Mysticism, Spiritual Beliefs and Psychological Influence.",
    interpretationNote:
      "Offered as an educational interpretation of Gendam—never a claim of supernatural control.",
    primaryCta: "Explore Gendam",
    secondaryCta: "Psychology & Science View",
    stat1Value: "6",
    stat1Label: "Core Beliefs",
    stat2Value: "5",
    stat2Label: "Broad Descriptions",
    stat3Value: "Java",
    stat3Label: "Cultural Heritage",
    artCaption: "Inspired by Javanese Geometric Heritage & Focused Awareness",
    artAlt:
      "Traditional Javanese-inspired geometric motif symbolizing focused attention and contemplation",
  },
  whatIsGendam: {
    eyebrow: "Section 01 · Cultural Overview",
    heading: "What is Gendam?",
    leadPrefix: "",
    leadStrong: "Gendam (Ilmu Gendam)",
    leadSuffix:
      " is a traditional Indonesian mystical practice associated with influencing another person's attention, emotions and consciousness. It is particularly associated with Javanese spiritual traditions.",
    boxLabel: "Conceptual Meaning",
    boxText: "The Art of Fascination, Suggestion, and Focused Attention",
    boxNote:
      "Used as a loose interpretive phrase to help readers understand the theme—not as a literal word-for-word translation of the Indonesian term.",
    closingText:
      "While folklore portrays Gendam through dramatic tales of presence and charm, modern scholarship treats it primarily as an expression of Javanese cultural beliefs, oral storytelling, and everyday social psychology.",
    imageAlt:
      "Minimalist Javanese Gunungan and botanical batik-inspired illustration symbolizing contemplation and heritage",
    imageCaption:
      "Conceptual heritage illustration inspired by Javanese Gunungan geometry and calm contemplation.",
    highlights: [
      {
        title: "Indonesian Cultural Background",
        text: "Across the Indonesian archipelago, oral traditions and folk stories have long explored charisma, spoken presence, and how calm focus shapes social interactions.",
      },
      {
        title: "Javanese Spiritual Traditions",
        text: "Gendam is particularly associated with Javanese spiritual heritage, where stories often emphasize discipline (tirakat), inner calm, breath steadiness, and ethical restraint.",
      },
      {
        title: "Cross-Cultural Understanding",
        text: "Its themes loosely echo familiar global concepts of fascination, focused awareness, and calm communication—without implying identical historical origins.",
      },
      {
        title: "Educational Framing",
        text: "This website examines Gendam as cultural heritage and folklore alongside modern psychology—never claiming supernatural certainty or guaranteed influence.",
      },
    ],
  },
  howItWorks: {
    eyebrow: "Section 02 · Traditional Descriptions",
    heading: "How Is Gendam Believed to Work?",
    lead: "In traditional Indonesian accounts, Gendam is described through six interconnected elements combining focus, intention, speech, and cultural symbolism.",
    disclaimerPill:
      "Traditional descriptions and beliefs — not scientifically established supernatural techniques.",
    items: [
      {
        id: "concentration",
        number: "01",
        title: "Concentration",
        subtitle: "Developing focused mental attention.",
        iconKey: "focus",
        description:
          "Traditional practitioners describe sustained, undivided attention as the foundation of calm presence and mental clarity before any practice begins.",
        traditionalContext:
          "Traditional description — comparable in everyday terms to mindfulness and sustained attention.",
      },
      {
        id: "intention",
        number: "02",
        title: "Intention (Niat)",
        subtitle: "Directing one's thoughts toward a particular purpose.",
        iconKey: "intention",
        description:
          "In Indonesian and Javanese spiritual customs, Niat refers to forming a clear, deliberate inner purpose that guides attitude, speech, and ethical restraint.",
        traditionalContext:
          "Traditional belief emphasizing conscious goal-setting and personal responsibility.",
      },
      {
        id: "mantras",
        number: "03",
        title: "Mantras",
        subtitle: "Repeating specific spiritual words or phrases.",
        iconKey: "mantra",
        description:
          "Oral Javanese traditions often incorporate rhythmic chants or traditional verses (rapalan) intended to steady breathing and deepen contemplative focus.",
        traditionalContext:
          "Cultural and devotional practice — not a scientifically demonstrated external force.",
      },
      {
        id: "inner-energy",
        number: "04",
        title: "Inner Energy (Tenaga Dalam)",
        subtitle: "A traditional belief in internal spiritual power.",
        iconKey: "energy",
        description:
          "Tenaga Dalam—literally 'inner power'—is widely referenced in Indonesian martial and mystical traditions as a cultivated sense of vital calm and poise.",
        traditionalContext:
          "Traditional spiritual concept rather than a measurable physical energy field.",
      },
      {
        id: "eye-contact",
        number: "05",
        title: "Eye Contact",
        subtitle: "Using the gaze to capture attention.",
        iconKey: "gaze",
        description:
          "Folklore highlights steady, composed eye contact as a way to hold a listener's attention and convey confidence during face-to-face communication.",
        traditionalContext:
          "In modern psychology, steady eye contact reflects social presence and rapport.",
      },
      {
        id: "suggestion",
        number: "06",
        title: "Suggestion",
        subtitle: "Influencing thoughts through communication.",
        iconKey: "suggestion",
        description:
          "Tone of voice, pacing, framing, and confidence shape how messages are received—bridging traditional folklore with everyday principles of persuasion.",
        traditionalContext:
          "Psychological suggestion and communication framing are well-studied phenomena.",
      },
    ],
  },
  types: {
    eyebrow: "Section 03 · Broad Descriptions",
    heading: "Types of Gendam",
    lead: "Explore five ways Gendam is commonly described across Javanese folklore, popular culture, and modern psychological commentary.",
    notePill: "These are broad descriptions, not a standardized classification.",
    cardTag: "Broad overview",
    learnMore: "Learn More",
    compareAll: "Compare All Five Descriptions",
    modalBadge: "Broad Description · Folklore & Commentary",
    modalTraditionalHeading: "Traditional Descriptions",
    modalPsychologyHeading: "Modern Psychological Perspective",
    modalNoteLabel: "Note:",
    modalReadFull: "Read Full Overview",
    modalClose: "Close",
    closeAria: "Close details",
    detailBack: "All Five Descriptions",
    detailBannerNote: "Broad Description · Not a Standardized Classification",
    detailOverviewHeading: "Cultural Overview",
    detailElementsHeading: "Commonly Described Elements",
    detailPsychologyHeading: "Modern Psychological Perspective",
    detailOthersHeading: "Other Broad Descriptions",
    indexEyebrow: "Folklore & Commentary",
    indexLead:
      "Five commonly discussed descriptions of Gendam across Javanese spiritual heritage and modern psychological writing.",
    items: [
      {
        slug: "traditional-gendam",
        title: "Traditional Gendam",
        subtitle: "Spiritual rituals and mantras.",
        iconKey: "ritual",
        shortDescription:
          "Rooted in older Javanese oral customs combining contemplative solitude, traditional chants (rapalan), and ceremonial etiquette passed between generations.",
        overview:
          "Traditional Gendam refers broadly to historical Indonesian folk practices associated with Javanese spiritual heritage (often discussed alongside Kejawen customs). Accounts typically describe disciplined preparation—fasting, quiet reflection, ethical vows, and the recitation of specific rhythmic phrases.",
        traditionalFeatures: [
          "Oral transmission of verses and etiquette from an elder or teacher",
          "Ritual periods of quiet contemplation, breath steadiness, and Niat",
          "Emphasis in classical stories on restraint and avoiding harm",
          "Regional variations across Central Java, East Java, and other islands",
        ],
        psychologicalLens:
          "From a cultural-psychology perspective, structured ritual, rhythmic speech, and quiet discipline naturally cultivate calm demeanor, self-assurance, and heightened focus—without requiring supernatural mechanisms.",
        culturalNote:
          "Described as a broad category within cultural storytelling rather than a single standardized curriculum or school.",
        cautionNote:
          "Claims of infallible mystical rituals sold online should be approached with healthy skepticism and critical thinking.",
      },
      {
        slug: "psychological-gendam",
        title: "Psychological Gendam",
        subtitle: "Suggestion and psychological influence.",
        iconKey: "psychology",
        shortDescription:
          "Modern discussions focusing on verbal framing, rapport, tone of voice, body language, and everyday suggestion—often compared to stage hypnosis and persuasion.",
        overview:
          "In contemporary Indonesian media and public commentary, the term 'psychological Gendam' is frequently used to describe non-mystical influence techniques: confident pacing, emotional attunement, rhetorical persuasion, and narrowing a listener's attention during conversation.",
        traditionalFeatures: [
          "Careful use of vocal tone, cadence, and pauses to hold attention",
          "Observing facial cues, posture, and emotional readiness",
          "Framing suggestions calmly inside relatable stories or questions",
          "Building rapid trust and rapport through active listening",
        ],
        psychologicalLens:
          "Modern cognitive and social psychology confirm that suggestion, expectation, cognitive load, and social compliance strongly influence human decision-making—though no one can override a person's free will automatically.",
        culturalNote:
          "Represents a modern interpretive bridge between traditional Indonesian narratives and behavioral communication studies.",
        cautionNote:
          "Ethical communication always respects informed consent. Deceptive persuasion or manipulation tactics are harmful and unacceptable.",
      },
      {
        slug: "energy-gendam",
        title: "Energy Gendam",
        subtitle: "Belief in transmitting spiritual energy.",
        iconKey: "energy",
        shortDescription:
          "Associated with Tenaga Dalam ('inner power') traditions describing calm breathwork, posture, and the belief that focused presence radiates outward.",
        overview:
          "Energy Gendam overlaps with popular beliefs surrounding Tenaga Dalam—an Indonesian concept found across spiritual circles and traditional martial arts (Pencak Silat). Practitioners describe cultivating internal vitality through breathing exercises and composure, believing it can be felt by others nearby.",
        traditionalFeatures: [
          "Structured diaphragmatic breathing and grounded posture",
          "Visualization exercises centered around calm inner warmth",
          "Tradition of stillness before speaking or entering a crowded space",
          "Stories attributing soothing or commanding presence to practiced elders",
        ],
        psychologicalLens:
          "While no scientific evidence supports transmitting supernatural spiritual energy between bodies, slow breathing, upright posture, and emotional regulation demonstrably change how calm and confident a person appears to others.",
        culturalNote:
          "This category describes traditional folk beliefs about subtle energy rather than a physics-based or medically proven force.",
        cautionNote:
          "Never substitute unverified 'energy' claims for medical, psychological, or professional care.",
      },
      {
        slug: "attraction-gendam",
        title: "Attraction Gendam",
        subtitle: "Practices claiming to increase personal magnetism.",
        iconKey: "attraction",
        shortDescription:
          "Folk practices associated with charisma, social warmth, and self-confidence—often discussed alongside Pengasihan traditions in Javanese culture.",
        overview:
          "Attraction Gendam is commonly mentioned alongside traditional Indonesian concepts of personal charm (such as Pengasihan or aura charisma). Traditional narratives describe cultivating poise, pleasant speech, and confident eye contact so others respond more warmly in social or business settings.",
        traditionalFeatures: [
          "Focus on calm facial expression, courteous speech, and neat bearing",
          "Traditional verses intended to inspire inner confidence",
          "Folklore surrounding merchants, speakers, and community leaders",
          "Close thematic overlap with Javanese charm and etiquette stories",
        ],
        psychologicalLens:
          "Psychologists note the 'halo effect,' mirroring, warmth, and genuine attentiveness naturally enhance perceived likability and charisma—far more reliably than mystical promises.",
        culturalNote:
          "A descriptive label used in folklore and popular literature, not a standardized or officially recognized discipline.",
        cautionNote:
          "Genuine respect, authenticity, and consent remain the foundation of healthy relationships and business trust.",
      },
      {
        slug: "distance-gendam",
        title: "Distance Gendam",
        subtitle: "Claims of influencing someone remotely.",
        iconKey: "distance",
        shortDescription:
          "Folklore and practitioner claims alleging mental or emotional influence across physical distance—an idea with zero scientific verification.",
        overview:
          "Distance Gendam appears frequently in mystical stories and online advertisements claiming a practitioner can send thoughts, emotions, or commands to someone far away through visualization or ritual alone. Historically, similar legends exist across many world cultures.",
        traditionalFeatures: [
          "Narratives centered on focused visualization and naming someone from afar",
          "Traditional stories linking long-distance prayers with emotional longing",
          "Frequently popularized in dramatic television, novels, and social media",
          "Often paired in modern ads with unverifiable remote guarantees",
        ],
        psychologicalLens:
          "There is zero scientific evidence that human thoughts or intentions can remotely control or compel another person's decisions across distance. Confirmation bias and coincidence commonly explain anecdotal stories.",
        culturalNote:
          "Included strictly as an educational overview of traditional folklore and claims—not as an endorsed or effective practice.",
        cautionNote:
          "Be especially cautious of paid services claiming guaranteed remote influence or 'distance control,' which are widely recognized as unreliable or exploitative.",
      },
    ],
  },
  claims: {
    eyebrow: "Section 04 · Folklore & Claims",
    heading: "Traditional Powers and Practitioner Claims",
    lead: "Across Indonesian folklore, oral stories, and contemporary practitioner websites, a wide range of abilities are frequently attributed to Ilmu Gendam.",
    disclaimerLabel: "Important Disclaimer:",
    disclaimerPrefix: "These are claims attributed to practitioners and traditional stories. They are ",
    disclaimerNot: "not",
    disclaimerSuffix: " proven abilities, verified supernatural powers, or guaranteed outcomes.",
    claimBadge: "Unverified practitioner claim",
    items: [
      "Increasing personal attraction.",
      "Developing a magnetic personality.",
      "Influencing people's decisions.",
      "Improving communication.",
      "Attracting customers.",
      "Influencing the subconscious mind.",
      "Controlling another person's thoughts.",
    ],
  },
  comparison: {
    eyebrow: "Section 05 · Cultural Comparison",
    heading: "Gendam vs Indian Spiritual Practices",
    lead: "An educational side-by-side overview highlighting rough conceptual parallels between Indonesian Gendam vocabulary and familiar Indian spiritual terms.",
    tableTitle: "Conceptual Reference Table",
    tableBadge: "Educational Comparison Only",
    colGendam: "Gendam Concept",
    colIndian: "Indian Equivalent",
    footnote:
      "These are rough conceptual similarities for educational comparison, not exact historical or spiritual equivalents.",
    rows: [
      {
        gendamConcept: "Mental Concentration",
        gendamContext: "Sustained, undivided inner focus",
        indianEquivalent: "Dharana",
        indianContext: "Single-pointed mental focus in yogic tradition",
      },
      {
        gendamConcept: "Focused Gazing",
        gendamContext: "Steady eye contact or visual fixation",
        indianEquivalent: "Trataka",
        indianContext: "Steady gazing practice used to quiet the mind",
      },
      {
        gendamConcept: "Inner Energy",
        gendamContext: "Tenaga Dalam — traditional internal power belief",
        indianEquivalent: "Prana Shakti",
        indianContext: "Traditional vital-force concept in yoga and Ayurveda",
      },
      {
        gendamConcept: "Spiritual Intention",
        gendamContext: "Niat — directed conscious purpose",
        indianEquivalent: "Sankalpa",
        indianContext: "Heartfelt vow or deliberate inner resolve",
      },
      {
        gendamConcept: "Hypnotic Influence",
        gendamContext: "Captivating attention and suggestive communication",
        indianEquivalent: "Sammohan",
        indianContext: "Traditional Sanskrit term for fascination or hypnosis",
      },
      {
        gendamConcept: "Attraction Rituals",
        gendamContext: "Pengasihan — attraction-oriented folklore",
        indianEquivalent: "Vashikaran",
        indianContext: "Folkloric ritual claims of drawing goodwill or attraction",
      },
      {
        gendamConcept: "Mantra Recitation",
        gendamContext: "Repetition of traditional Javanese phrases (rapalan)",
        indianEquivalent: "Mantra Japa",
        indianContext: "Rhythmic repetition of sacred syllables or phrases",
      },
    ],
  },
  science: {
    eyebrow: "Section 06 · Evidence & Perspective",
    heading: "Traditional Mysticism Meets Modern Psychology",
    lead: "Psychological phenomena such as suggestion, persuasion, focused attention and expectation are real. However, there is no scientific evidence proving that Gendam can supernaturally control another person's mind, transmit invisible energy, or act remotely across distance.",
    phenomena: [
      {
        title: "Suggestion",
        text: "Carefully worded framing, expectation cues, and calm pacing can subtly nudge how people interpret ambiguous moments.",
      },
      {
        title: "Persuasion",
        text: "Credibility, emotional warmth, storytelling, and social proof strongly shape everyday human decisions.",
      },
      {
        title: "Focused Attention",
        text: "When attention narrows onto one speaker or stimulus, competing distractions fade temporarily from awareness.",
      },
      {
        title: "Expectation",
        text: "What we anticipate—such as trusting an authoritative figure—measurably colors perception and recall.",
      },
    ],
    supportedHeading: "Supported by Modern Psychology",
    supportedBullets: [
      "Rapport, tone of voice, and body language influence comfort and trust.",
      "Selective attention and distraction affect recall in high-stress moments.",
      "Expectation and cognitive bias shape how people interpret social encounters.",
      "Calm breathwork and upright posture measurably support self-regulation.",
    ],
    unsupportedHeading: "Not Scientifically Established",
    unsupportedBullets: [
      "Overriding another person's free will through mystical mantras alone.",
      "Transmitting supernatural spiritual energy fields (Tenaga Dalam).",
      "Remotely influencing or controlling someone across physical distance.",
      "Guaranteed wealth, romance, or customer attraction through rituals.",
    ],
  },
  blog: {
    eyebrow: "Knowledge Library",
    heading: "Articles on Gendam & Psychology",
    lead: "Balanced readings exploring Indonesian mysticism, Javanese spiritual traditions, Indian conceptual comparisons, and the psychology of suggestion.",
    pageEyebrow: "GENDAM Knowledge Library",
    pageHeading: "Articles & Research Notes",
    pageLead:
      "Explore Indonesian cultural heritage, Javanese mystical beliefs, and evidence-based psychology of attention and suggestion.",
    featuredBadge: "Featured Article",
    readFull: "Read Full Article",
    readShort: "Read",
    allArticles: "View All Articles",
    searchPlaceholder: "Search articles...",
    searchAria: "Search Gendam articles",
    emptyPrefix: "No articles matched",
    emptySuffix: "Try clearing your search or choosing another category.",
    allCategoryLabel: "All",
    backToAll: "Back to All Articles",
    educationalNotice:
      "Educational notice: This article distinguishes Indonesian cultural folklore and traditional beliefs from scientifically established psychology.",
    continueReading: "Continue Reading",
    readArticle: "Read article",
    dateLocale: "en-US",

  },
  faq: {
    eyebrow: "Common Questions",
    heading: "Frequently Asked Questions",
    lead: "Clear answers about Gendam (Ilmu Gendam), Javanese spiritual traditions, practitioner claims, Indian conceptual comparisons, and scientific evidence.",
    items: [
      {
        question: "What is Gendam (Ilmu Gendam)?",
        answer:
          "Gendam (Ilmu Gendam) is a traditional Indonesian mystical practice—particularly associated with Javanese spiritual traditions—linked in folklore with influencing attention, emotions, and consciousness.",
      },
      {
        question: "Is Gendam scientifically proven?",
        answer:
          "No supernatural mechanisms behind Gendam (such as transmitting spiritual energy, mind control, or remote distance influence) are scientifically proven. However, everyday psychological phenomena like suggestion, persuasion, focused attention, and expectation are well documented by modern science.",
      },
      {
        question: "Are traditional terms like Niat and Tenaga Dalam scientific concepts?",
        answer:
          "No. Niat refers to conscious intention, and Tenaga Dalam refers to a traditional cultural belief in inner spiritual power. Both belong to Indonesian heritage and contemplative folklore rather than physics or empirical medicine.",
      },
      {
        question: "Are the five types of Gendam an official classification?",
        answer:
          "No. Labels such as Traditional, Psychological, Energy, Attraction, and Distance Gendam are broad educational descriptions drawn from folklore and modern commentary, not a standardized taxonomy or certified discipline.",
      },
      {
        question: "Can Gendam control another person's thoughts or guarantee results?",
        answer:
          "No reliable scientific evidence supports controlling another person's thoughts, overriding free will, or guaranteeing attraction or business outcomes. Be cautious of anyone promising guaranteed mystical results in exchange for money.",
      },
      {
        question: "How do Gendam concepts compare with Indian spiritual terms?",
        answer:
          "For educational comparison, terms like concentration, gaze, inner energy, intention, and mantra recitation share rough conceptual similarities with Dharana, Trataka, Prana Shakti, Sankalpa, and Mantra Japa. These are analogies, not exact historical equivalents.",
      },
    ],
  },
  contact: {
    eyebrow: "Reach Out",
    heading: "Contact & Cultural Enquiries",
    lead: "Have a question, correction, or cultural note about Indonesian mysticism, Javanese spiritual traditions, or the psychology of suggestion? Send us a message.",
    emailLabel: "Email",
    focusLabel: "Focus",
    focusValue: "Educational resource on Gendam (Ilmu Gendam) traditions & psychology",
    formHeading: "Send a Message",
    nameLabel: "Name *",
    namePlaceholder: "Full name",
    emailFieldLabel: "Email *",
    emailPlaceholder: "you@example.com",
    topicLabel: "Topic",
    topics: [
      "General Cultural Question",
      "Javanese Traditions & Folklore",
      "Psychology & Suggestion",
      "Content Feedback / Correction",
    ],
    messageLabel: "Message *",
    messagePlaceholder: "Share your question or feedback...",
    submitButton: "Send Message",
    submittingButton: "Sending…",
    refLabel: "Reference ID:",
    errors: {
      nameInvalid: "Please enter your full name.",
      emailInvalid: "Please enter a valid email address.",
      messageInvalid: "Please enter a message of at least 10 characters.",
      generic: "Please verify your details and try again.",
      network: "Unable to send message right now. Please try again.",
    },
    successMessage:
      "Thank you for contacting GENDAM (Ilmu Gendam). Your message has been received.",
  },
  footer: {
    tagline: "Indonesian Mysticism, Spiritual Beliefs & Psychology",
    about:
      "An educational resource exploring traditional Indonesian mysticism, Javanese spiritual traditions, practitioner claims, and the modern psychology of suggestion.",
    exploreHeading: "Explore Sections",
    typesHeading: "Types Overview",
    contactHeading: "Contact & Notes",
    focusNote: "Indonesian & Javanese Cultural Studies",
    copyright: "GENDAM (Ilmu Gendam). Educational content only.",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    disclaimer: "Disclaimer",
  },
  legal: {
    eyebrow: "Legal Information",
    transparencyEyebrow: "Transparency Notice",
    lastUpdated: "Last updated: December 2026",
    privacyTitle: "Privacy Policy",
    privacyParagraphs: [
      "When you submit the contact form on GENDAM (Ilmu Gendam), the details you voluntarily provide (such as your name, email address, topic, and message) are used strictly to review and respond to your enquiry.",
    ],
    privacyContactPrefix:
      "We do not sell, rent, or trade visitor information. For privacy questions, contact",
    termsTitle: "Terms & Conditions",
    termsParagraphs: [
      "GENDAM (Ilmu Gendam) provides strictly educational, cultural, and informational content exploring traditional Indonesian mysticism, Javanese spiritual beliefs, and modern psychology of suggestion.",
      "We do not sell supernatural services, promise guaranteed results, or encourage coercive or manipulative influence over others.",
    ],
    disclaimerTitle: "Educational Disclaimer",
    disclaimerParagraphs: [
      "All descriptions of Gendam (Ilmu Gendam), Tenaga Dalam, mantras, and practitioner claims on this website represent traditional Indonesian cultural beliefs and folklore. They are presented for educational understanding only and are not scientifically proven supernatural powers or guaranteed outcomes.",
      "While psychological phenomena such as suggestion, persuasion, focused attention, and expectation are real and documented by modern science, there is no scientific evidence supporting supernatural mind control or remote influence across distance.",
      "Conceptual comparisons with Indian spiritual terms (such as Dharana, Trataka, Prana Shakti, Sankalpa, Sammohan, Vashikaran, and Mantra Japa) are rough analogies for educational clarity, not exact historical or spiritual equivalents.",
    ],
  },
  notFound: {
    eyebrow: "Page Not Found",
    description:
      "The page you are looking for does not exist or has moved. Return to the home page to explore Ilmu Gendam traditions and modern psychological perspectives.",
    backHome: "Back to Home",
    typesLink: "Types of Gendam",
    articlesLink: "Articles",
  },
  errorPage: {
    eyebrow: "Unexpected Error",
    heading: "Something Went Wrong",
    description:
      "We encountered a temporary issue while rendering this page. Please try again or return to the home page.",
    tryAgain: "Try Again",
    backHome: "Back to Home",
  },
  backToTopAria: "Back to top",
};
