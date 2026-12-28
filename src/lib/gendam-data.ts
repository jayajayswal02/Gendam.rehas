export interface GendamMechanism {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  iconKey: "focus" | "intention" | "mantra" | "energy" | "gaze" | "suggestion";
  description: string;
  traditionalContext: string;
}

export const HOW_GENDAM_WORKS: GendamMechanism[] = [
  {
    id: "concentration",
    number: "01",
    title: "Concentration",
    subtitle: "Developing focused mental attention.",
    iconKey: "focus",
    description:
      "Traditional practitioners describe sustained, undivided attention as the foundation of calm presence and mental clarity before any practice begins.",
    traditionalContext: "Traditional description — comparable in everyday terms to mindfulness and sustained attention.",
  },
  {
    id: "intention",
    number: "02",
    title: "Intention (Niat)",
    subtitle: "Directing one's thoughts toward a particular purpose.",
    iconKey: "intention",
    description:
      "In Indonesian and Javanese spiritual customs, Niat refers to forming a clear, deliberate inner purpose that guides attitude, speech, and ethical restraint.",
    traditionalContext: "Traditional belief emphasizing conscious goal-setting and personal responsibility.",
  },
  {
    id: "mantras",
    number: "03",
    title: "Mantras",
    subtitle: "Repeating specific spiritual words or phrases.",
    iconKey: "mantra",
    description:
      "Oral Javanese traditions often incorporate rhythmic chants or traditional verses (rapalan) intended to steady breathing and deepen contemplative focus.",
    traditionalContext: "Cultural and devotional practice — not a scientifically demonstrated external force.",
  },
  {
    id: "inner-energy",
    number: "04",
    title: "Inner Energy (Tenaga Dalam)",
    subtitle: "A traditional belief in internal spiritual power.",
    iconKey: "energy",
    description:
      "Tenaga Dalam—literally 'inner power'—is widely referenced in Indonesian martial and mystical traditions as a cultivated sense of vital calm and poise.",
    traditionalContext: "Traditional spiritual concept rather than a measurable physical energy field.",
  },
  {
    id: "eye-contact",
    number: "05",
    title: "Eye Contact",
    subtitle: "Using the gaze to capture attention.",
    iconKey: "gaze",
    description:
      "Folklore highlights steady, composed eye contact as a way to hold a listener's attention and convey confidence during face-to-face communication.",
    traditionalContext: "In modern psychology, steady eye contact reflects social presence and rapport.",
  },
  {
    id: "suggestion",
    number: "06",
    title: "Suggestion",
    subtitle: "Influencing thoughts through communication.",
    iconKey: "suggestion",
    description:
      "Tone of voice, pacing, framing, and confidence shape how messages are received—bridging traditional folklore with everyday principles of persuasion.",
    traditionalContext: "Psychological suggestion and communication framing are well-studied phenomena.",
  },
];

export interface GendamTypeDetail {
  slug: string;
  title: string;
  subtitle: string;
  iconKey: "ritual" | "psychology" | "energy" | "attraction" | "distance";
  shortDescription: string;
  overview: string;
  traditionalFeatures: string[];
  psychologicalLens: string;
  culturalNote: string;
  cautionNote: string;
}

export const GENDAM_TYPES: GendamTypeDetail[] = [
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
];

export const PRACTITIONER_CLAIMS: string[] = [
  "Increasing personal attraction.",
  "Developing a magnetic personality.",
  "Influencing people's decisions.",
  "Improving communication.",
  "Attracting customers.",
  "Influencing the subconscious mind.",
  "Controlling another person's thoughts.",
];

export interface ComparisonRow {
  gendamConcept: string;
  gendamContext: string;
  indianEquivalent: string;
  indianContext: string;
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    gendamConcept: "Mental Concentration",
    gendamContext: "Sustained, undivided inner focus",
    indianEquivalent: "Dharana (धारणा)",
    indianContext: "Single-pointed mental focus in yogic tradition",
  },
  {
    gendamConcept: "Focused Gazing",
    gendamContext: "Steady eye contact or visual fixation",
    indianEquivalent: "Trataka (त्राटक)",
    indianContext: "Steady gazing practice used to quiet the mind",
  },
  {
    gendamConcept: "Inner Energy",
    gendamContext: "Tenaga Dalam — traditional internal power belief",
    indianEquivalent: "Prana Shakti (प्राण शक्ति)",
    indianContext: "Traditional vital-force concept in yoga and Ayurveda",
  },
  {
    gendamConcept: "Spiritual Intention",
    gendamContext: "Niat — directed conscious purpose",
    indianEquivalent: "Sankalpa (संकल्प)",
    indianContext: "Heartfelt vow or deliberate inner resolve",
  },
  {
    gendamConcept: "Hypnotic Influence",
    gendamContext: "Captivating attention and suggestive communication",
    indianEquivalent: "Sammohan (सम्मोहन)",
    indianContext: "Traditional Hindi/Sanskrit term for fascination or hypnosis",
  },
  {
    gendamConcept: "Attraction Rituals",
    gendamContext: "Pengasihan / attraction-oriented folklore",
    indianEquivalent: "Vashikaran (वशीकरण)",
    indianContext: "Folkloric ritual claims of drawing goodwill or attraction",
  },
  {
    gendamConcept: "Mantra Recitation",
    gendamContext: "Repetition of traditional Javanese phrases (rapalan)",
    indianEquivalent: "Mantra Japa (मंत्र जाप)",
    indianContext: "Rhythmic repetition of sacred syllables or phrases",
  },
];

export interface FAQItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FAQItem[] = [
  {
    question: "What is Gendam (Ilmu Gendam)?",
    answer:
      "Gendam (Ilmu Gendam) is a traditional Indonesian mystical practice—particularly associated with Javanese spiritual traditions—linked in folklore with influencing attention, emotions, and consciousness. In Hindi, it is loosely described as सम्मोहन एवं चेतना आकर्षण विद्या.",
  },
  {
    question: "Is Gendam scientifically proven?",
    answer:
      "No supernatural mechanisms behind Gendam (such as transmitting spiritual energy, mind control, or remote distance influence) are scientifically proven. However, everyday psychological phenomena like suggestion, persuasion, focused attention, and expectation are well documented by modern science.",
  },
  {
    question: "How does the Hindi phrase 'सम्मोहन एवं चेतना आकर्षण विद्या' relate to Gendam?",
    answer:
      "It serves as a loose conceptual interpretation for Hindi-speaking readers to convey ideas of fascination, attention, and mental focus—not as a literal linguistic translation of the Indonesian/Javanese term Gendam.",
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
];
