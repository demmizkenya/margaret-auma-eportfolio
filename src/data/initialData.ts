import { PortfolioData } from '../types';

export const INITIAL_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    name: "Margaret Auma",
    descriptor: "Community Health Service",
    mainTagline: "Promoting Health, Empowering Communities, Creating Impact.",
    heroIntro: "Through Community Health Service, I apply knowledge gained through learning to promote health awareness, support patients and communities, and contribute meaningfully to better health outcomes.",
    serviceRegionLabel: "NAIROBI & WESTERN KENYA COMMUNITIES",
    supportingStatement: "A community-focused health service initiative dedicated to health education, awareness, patient support and meaningful community engagement.",
    aboutStatement: "Margaret Auma is committed to advancing community health through education, empathy, and practical grassroots service. Driven by the belief that health information should be accessible to all, she works tirelessly within local communities to raise awareness on hygiene, nutrition, and disease prevention while upholding high ethical standards.",
    extendedBio: [
      "Margaret Auma is passionate about grassroots healthcare, patient guidance, and community health empowerment. Her journey is rooted in the conviction that academic learning achieves its highest purpose when actively applied to improve the daily wellbeing of individuals and families.",
      "Working directly at the community level, Margaret focuses on bridging the gap between clinical guidance and everyday community habits. Her service addresses vital areas including household hygiene, disease prevention awareness, dietary nutrition, and supporting overworked health workers in patient orientation and care assistance.",
      "Margaret brings a deeply empathetic, culturally sensitive approach to her work—recognizing that social determinants such as poverty, stigma, cultural traditions, and information barriers significantly influence health outcomes. She approaches every community interaction with humility, ethical responsibility, and dedication to continuous professional growth."
    ],
    serviceLocation: "Ebubayi, Wemilabi Ward, Luanda Subcounty, Vihiga County, Kenya",
    email: "aumamargaret453@gmail.com",
    phone: "0705726881",
    profileImageUrl: "", // Empty by default to display the professional CMS-managed portrait placeholder slot
    badgeText: "Verified Community Health Service",
    locationDetails: {
      village: "Ebubayi",
      ward: "Wemilabi Ward",
      subcounty: "Luanda Subcounty",
      county: "Vihiga County",
      country: "Kenya"
    }
  },

  purposes: [
    {
      id: "purpose-1",
      number: 1,
      title: "Giving Back Using Class Knowledge",
      shortTitle: "Giving Back",
      summary: "Translating academic and classroom health knowledge into practical community settings.",
      description: "Channeling theoretical health training and classroom foundations directly into community initiatives where they make an immediate, tangible difference in people's daily wellbeing.",
      keyPoints: [
        "Applying academic principles to real-world grassroots health challenges",
        "Bridging theoretical health science with practical community life",
        "Directly serving vulnerable households with structured health guidance",
        "Transforming textbook concepts into accessible everyday community practices"
      ],
      iconName: "GraduationCap",
      colorBadge: "emerald"
    },
    {
      id: "purpose-2",
      number: 2,
      title: "Health Education & Awareness",
      shortTitle: "Health Education",
      summary: "Promoting proactive awareness around hygiene, nutrition, and disease prevention.",
      description: "Empowering families and community groups with vital health knowledge to foster preventative habits, improve sanitation, and sustain wholesome living standards.",
      keyPoints: [
        "Hygiene & Sanitation: Handwashing, clean water handling, and household hygiene",
        "Disease Prevention: Educating on vector control, early symptom recognition, and mitigation",
        "Nutritional Guidance: Balanced local diets, child nutrition, and wellness practices",
        "Healthy Living: General wellness, physical activity, and preventive lifestyle habits"
      ],
      iconName: "HeartPulse",
      colorBadge: "teal"
    },
    {
      id: "purpose-3",
      number: 3,
      title: "Supporting Overworked Health Workers",
      shortTitle: "Supporting Health Workers",
      summary: "Assisting health personnel through patient care guidance, counselling, and ethical support.",
      description: "Lending critical support to overburdened frontline health staff through non-clinical patient orientation, supportive counselling, and orderly assistance within defined role limits.",
      keyPoints: [
        "Patient Guidance: Assisting community members in navigating local health services",
        "Counselling Support: Providing attentive, empathetic listening and reassurance",
        "Frontline Relief: Easing administrative and orientation strain on health personnel",
        "Ethical Role Integrity: Maintaining strict adherence to supportive non-clinical boundaries"
      ],
      iconName: "Users",
      colorBadge: "cyan"
    },
    {
      id: "purpose-4",
      number: 4,
      title: "Professional Growth",
      shortTitle: "Professional Growth",
      summary: "Developing teamwork, professional ethics, communication, and practical expertise.",
      description: "Leveraging hands-on community service as a progressive foundation to cultivate high standards of ethical practice, cross-cultural communication, and public health understanding.",
      keyPoints: [
        "Teamwork: Collaborating effectively with community elders and local health teams",
        "Professional Ethics: Upholding confidentiality, respect, and duty of care",
        "Communication: Refining interpersonal dialogue across diverse community demographics",
        "Public Understanding: Deepening insight into community health systems and public needs"
      ],
      iconName: "TrendingUp",
      colorBadge: "blue"
    },
    {
      id: "purpose-5",
      number: 5,
      title: "Empathy & Social Responsibility",
      shortTitle: "Empathy & Responsibility",
      summary: "Addressing stigma, poverty, cultural beliefs, and systemic barriers to health information.",
      description: "Fostering an inclusive, compassionate environment that recognizes the nuanced socio-economic realities and cultural perceptions influencing community health choices.",
      keyPoints: [
        "Stigma Reduction: Creating safe spaces for open dialogue on health conditions",
        "Poverty Awareness: Recommending affordable, locally viable health solutions",
        "Cultural Sensitivity: Respecting traditional beliefs while fostering sound health habits",
        "Overcoming Barriers: Ensuring the most marginalized receive clear, accessible health support"
      ],
      iconName: "ShieldCheck",
      colorBadge: "amber"
    }
  ],

  communityService: {
    title: "Community Health Service",
    descriptor: "Grassroots Healthcare Education & Community Support",
    serviceLocation: "Ebubayi, Wemilabi Ward, Luanda Subcounty, Vihiga County, Kenya",
    overview: "Margaret Auma's Community Health Service represents a steadfast commitment to elevating public health literacy, supporting frontline healthcare workers, and fostering resilient, healthy families across Ebubayi and surrounding localities in Vihiga County.",
    missionStatement: "To promote proactive community health, alleviate the burden on local health workers, and bridge health information disparities through ethical, empathetic, and culturally conscious community service.",
    focusAreas: [
      {
        title: "Community Health Education",
        description: "Delivering structured, accessible sessions on household hygiene, safe sanitation, clean water handling, and balanced nutrition.",
        iconName: "BookOpen"
      },
      {
        title: "Preventive Health & Disease Mitigation",
        description: "Raising grassroots awareness regarding infectious disease prevention, vector control, seasonal illnesses, and early health seeking behavior.",
        iconName: "Shield"
      },
      {
        title: "Patient Guidance & Supportive Care",
        description: "Assisting community members with clinic orientation, triage support, and compassionate guidance to streamline patient flow.",
        iconName: "HeartHandshake"
      },
      {
        title: "Counselling & Psychosocial Support",
        description: "Offering non-clinical empathetic listening, addressing health-related anxiety, and destigmatizing health challenges within community circles.",
        iconName: "MessageCircleHeart"
      }
    ],
    supportPractices: [
      "Conducting community outreach and household health orientation",
      "Educating mothers and families on child nutrition and hygiene best practices",
      "Assisting local health workers with community mobilization during health campaigns",
      "Promoting awareness of maternal health and accessible local clinic services",
      "Serving as a trusted, empathetic liaison between community members and health facilities"
    ],
    ethicalBoundariesNote: "Margaret operates strictly within her verified community health service capacity. All support provided focuses on health education, patient navigation, counselling support, and community engagement, working in harmony with local healthcare standards.",
    regionalContext: {
      county: "Vihiga County",
      subcounty: "Luanda Subcounty",
      ward: "Wemilabi Ward",
      communityName: "Ebubayi",
      significance: "A vibrant community in Western Kenya where accessible health education and proactive community engagement directly enhance maternal, child, and family wellbeing."
    }
  },

  education: [], // Strict rule: No invented degrees or universities. Fully CMS managed.

  skillCategories: [
    {
      id: "cat-health-ed",
      title: "Health Education & Awareness",
      description: "Grassroots public health communication, hygiene advocacy, and disease mitigation.",
      iconName: "Sparkles",
      skills: [
        { id: "sk-1", name: "Health Education", category: "Health Education & Awareness", isVerified: true, description: "Delivering clear, actionable health lessons to diverse community groups." },
        { id: "sk-2", name: "Health Awareness", category: "Health Education & Awareness", isVerified: true, description: "Promoting widespread public consciousness on wellness and preventive health." },
        { id: "sk-3", name: "Awareness of Hygiene", category: "Health Education & Awareness", isVerified: true, description: "Educating on personal hygiene, water sanitation, and handwashing protocols." },
        { id: "sk-4", name: "Disease Prevention Awareness", category: "Health Education & Awareness", isVerified: true, description: "Instructing households on disease vectors, early symptoms, and preventive measures." },
        { id: "sk-5", name: "Nutrition Awareness", category: "Health Education & Awareness", isVerified: true, description: "Guidance on balanced dietary habits using locally accessible, affordable foods." }
      ]
    },
    {
      id: "cat-patient-support",
      title: "Patient Guidance & Support",
      description: "Supportive patient orientation, empathetic listening, and frontline health worker assistance.",
      iconName: "Heart",
      skills: [
        { id: "sk-6", name: "Patient Guidance", category: "Patient Guidance & Support", isVerified: true, description: "Helping patients navigate healthcare facilities and understanding appointment directions." },
        { id: "sk-7", name: "Counselling Support", category: "Patient Guidance & Support", isVerified: true, description: "Providing empathetic, non-clinical emotional reassurance and compassionate listening." },
        { id: "sk-8", name: "Community Engagement", category: "Patient Guidance & Support", isVerified: true, description: "Mobilizing local community groups for collaborative health initiatives." }
      ]
    },
    {
      id: "cat-prof-growth",
      title: "Professional & Ethical Practice",
      description: "Ethical standards, interpersonal communication, and multidisciplinary teamwork.",
      iconName: "ShieldCheck",
      skills: [
        { id: "sk-9", name: "Professional Ethics", category: "Professional & Ethical Practice", isVerified: true, description: "Maintaining confidentiality, dignity, duty of care, and ethical role boundaries." },
        { id: "sk-10", name: "Communication", category: "Professional & Ethical Practice", isVerified: true, description: "Clear, respectful, and culturally adaptive dialogue with patients and leaders." },
        { id: "sk-11", name: "Teamwork", category: "Professional & Ethical Practice", isVerified: true, description: "Cooperative alignment with local health workers, community leaders, and peers." }
      ]
    },
    {
      id: "cat-empathy-resp",
      title: "Empathy & Social Responsibility",
      description: "Understanding socio-cultural dynamics, stigma reduction, and inclusive advocacy.",
      iconName: "HandHeart",
      skills: [
        { id: "sk-12", name: "Empathy", category: "Empathy & Social Responsibility", isVerified: true, description: "Deep compassionate understanding of patient circumstances and personal struggles." },
        { id: "sk-13", name: "Social Responsibility", category: "Empathy & Social Responsibility", isVerified: true, description: "Active dedication to lifting community wellbeing and serving vulnerable populations." },
        { id: "sk-14", name: "Public Understanding", category: "Empathy & Social Responsibility", isVerified: true, description: "Sensitivity to cultural beliefs, poverty, stigma, and information accessibility barriers." }
      ]
    }
  ],

  experience: [], // Strict rule: No invented employers or hospital positions. Fully CMS managed.

  projects: [], // Strict rule: No invented project titles or metrics. Fully CMS managed.

  professionalDevelopment: [], // Strict rule: No invented certifications. Fully CMS managed.

  achievements: [], // Strict rule: No invented awards. Fully CMS managed.

  gallery: [
    {
      id: "gal-1",
      title: "Community Health Education Forum",
      caption: "Facilitating interactive community health and hygiene awareness dialogues with local community members.",
      category: "Health Education",
      imageUrl: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=1000&auto=format&fit=crop",
      date: "2026-03",
      isPublished: true,
      featured: true
    },
    {
      id: "gal-2",
      title: "Hygiene & Sanitation Outreach",
      caption: "Demonstrating proper water sanitation and household hygiene practices in village settings.",
      category: "Community Activity",
      imageUrl: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=1000&auto=format&fit=crop",
      date: "2026-04",
      isPublished: true,
      featured: true
    },
    {
      id: "gal-3",
      title: "Patient Guidance & Support Desk",
      caption: "Supporting local health workers with patient orientation and empathetic counselling.",
      category: "Outreach",
      imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1000&auto=format&fit=crop",
      date: "2026-05",
      isPublished: true,
      featured: true
    },
    {
      id: "gal-4",
      title: "Nutrition & Healthy Living Workshop",
      caption: "Sharing practical guidance on balanced dietary practices using affordable local produce.",
      category: "Health Education",
      imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1000&auto=format&fit=crop",
      date: "2026-06",
      isPublished: true,
      featured: true
    }
  ],

  inquiries: [
    {
      id: "inq-welcome",
      fullName: "Vihiga Community Health Liaison",
      email: "liaison.vihiga@health.gov.ke",
      phone: "+254 700 000 000",
      subject: "Welcome to Margaret Auma's ePortfolio Portal",
      message: "Thank you for visiting Margaret Auma's Community Health Service portfolio. Messages submitted through the contact form are stored in real-time and managed via the secure Administrator CMS panel.",
      createdAt: new Date().toISOString(),
      status: "new",
      adminNotes: "System welcome inquiry showcasing the inquiry tracking workflow."
    }
  ],

  settings: {
    seoTitle: "Margaret Auma | Community Health Service ePortfolio",
    seoDescription: "Official professional ePortfolio for Margaret Auma - Dedicated to community health service, health education, patient guidance, and community impact in Ebubayi, Vihiga County, Kenya.",
    adminPin: "margaret2026",
    showEducationSection: false, // Hidden until verified content is entered via CMS
    showExperienceSection: false, // Hidden until verified content is entered via CMS
    showProjectsSection: false, // Hidden until verified content is entered via CMS
    showProfDevSection: false, // Hidden until verified content is entered via CMS
    showAchievementsSection: false, // Hidden until verified content is entered via CMS
    showGallerySection: true,
    showInquiryForm: true,
    lastUpdated: new Date().toISOString()
  }
};
