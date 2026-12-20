export type ProjectCategory =
  | 'All'
  | 'AI & ML'
  | 'Web & Full-Stack'
  | 'Mobile & Hardware'
  | 'Systems & Algorithms';

export interface EducationItem {
  title: string;
  institution: string;
  period: string;
  status: string;
  summary: string;
  highlights: string[];
}

export interface SkillGroup {
  name: string;
  description: string;
  skills: string[];
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  type: 'Internship' | 'Leadership' | 'Ambassador';
  summary: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  featured?: boolean;
  image?: string;
  imageAlt?: string;
  summary: string;
  details: string;
  tech: string[];
}

export interface AchievementStat {
  label: string;
  value: number;
  suffix?: string;
}

export interface ContactLink {
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const PROFILE = {
  brandName: 'Laraib Sajjad',
  navItems: [
    {id: 'about', label: 'About'},
    {id: 'skills', label: 'Skills'},
    {id: 'work', label: 'Work'},
    {id: 'experience', label: 'Experience'},
    {id: 'education', label: 'Education'},
    {id: 'awards', label: 'Awards'},
    {id: 'strengths', label: 'Leadership'},
    {id: 'contact', label: 'Contact'},
  ],
  hero: {
    badge: 'Open to Internships & Jobs',
    greeting: 'Laraib Sajjad',
    role: 'AI / ML & AI Agent Engineering student',
    typewriterRoles: [
      'AI / ML & AI Agent Engineer',
      'Computer Vision Builder',
      'Frontend & UI/UX Developer',
      'n8n & MCP Workflow Automation',
    ],
    tagline:
      'Professional developer working across AI & machine learning, computer vision and frontend engineering, turning research ideas into interfaces people can actually use.',
    primaryCta: 'Chat with my AI',
    secondaryCta: 'View Projects',
    location: 'Rawalpindi, Pakistan',
    portrait: '/assets/aistudio/Professional_Portrait_with_Burgundy_Hijab_a9f44f69.png',
    portraitAlt: 'Portrait of Laraib Sajjad',
    quickHighlights: [
      {label: 'Focus', value: 'AI/ML & AI Agents'},
      {label: 'Current Role', value: 'Intern at NSTP, NUST'},
      {label: 'Degree', value: 'BSCS, RWU (2023–2027)'},
      {label: 'Languages', value: 'English · Urdu · Roman Urdu'},
    ],
  },
  about: {
    eyebrow: 'About Me',
    heading: 'Building thoughtful AI systems people actually enjoy using.',
    paragraphs: [
      'I am a BSCS student at Rawalpindi Women University, currently completing a 3-month PSEB AI course (28 Nov 2026 – 28 Feb 2027). My work sits at the intersection of machine learning, autonomous AI agents, and clean, accessible frontend engineering.',
      'Beyond shipping projects, my goal is to build a long-term career in AI/ML and AI agent engineering while continuing to support Pakistani CS students through practical tech-education content—sharing GitHub workflows and portfolio tips on LinkedIn.',
    ],
    focusCard: {
      title: 'Career Goal',
      text: 'Contribute to applied AI/ML and AI agent engineering teams, and empower fellow Pakistani CS students with actionable GitHub and portfolio guidance.',
    },
    languages: [
      {name: 'English', level: 'Fluent'},
      {name: 'Urdu', level: 'Native'},
      {name: 'Roman Urdu', level: 'Fluent'},
    ],
  },
  education: [
    {
      title: '3-Month PSEB AI Course',
      institution: 'Pakistan Software Export Board (PSEB)',
      period: '28 Nov 2026 – 28 Feb 2027',
      status: 'In Progress',
      summary:
        'Intensive applied artificial intelligence program focused on modern machine learning pipelines, model training, embeddings, and AI agent engineering.',
      highlights: ['Machine Learning Pipelines', 'AI Agents & Workflows', 'Applied Model Evaluation'],
    },
    {
      title: 'Bachelor of Science in Computer Science (BSCS)',
      institution: 'Rawalpindi Women University (RWU)',
      period: '2023 — 2027 (expected)',
      status: 'Current Student',
      summary:
        'Strong foundation in algorithms, software engineering, computer architecture, databases, computer vision, and full-stack product development—paired with campus-wide technical leadership.',
      highlights: ['Final Year Project: AM I (SafeBand)', 'President, Entrepreneurship & Innovation Society', 'International AI Symposium Lead'],
    },
  ] as EducationItem[],
  skillGroups: [
    {
      name: 'AI / ML & Computer Vision',
      description: 'Core modeling, vision, and preprocessing foundations.',
      skills: [
        'Python',
        'Neural Networks',
        'Supervised & Unsupervised Learning',
        'Image Processing',
        'Classification',
        'Data Preprocessing',
      ],
    },
    {
      name: 'Programming',
      description: 'Systems, scripting, mobile, and low-level languages.',
      skills: ['Python', 'C++', 'C#', 'JavaScript', 'Dart', 'x86 Assembly (MASM)'],
    },
    {
      name: 'Web',
      description: 'Accessible, responsive, interactive product interfaces.',
      skills: [
        'HTML5',
        'CSS3',
        'JavaScript',
        'React',
        'Node.js',
        'Responsive Design',
        'Interactive UX',
      ],
    },
    {
      name: 'Mobile',
      description: 'Cross-platform mobile apps and real-time backends.',
      skills: ['Flutter', 'Firebase'],
    },
    {
      name: 'Game Development',
      description: 'Interactive 2D/3D prototyping and logic.',
      skills: ['Unity'],
    },
    {
      name: 'Tools & Platforms',
      description: 'Design, data apps, version control, and storage.',
      skills: ['Git/GitHub', 'Figma', 'Canva', 'Streamlit', 'MySQL', 'MongoDB'],
    },
    {
      name: 'AI Agents & Automation',
      description: 'Orchestrating workflows and intelligent assistants.',
      skills: ['AI Agents', 'n8n Workflows', 'Model Training'],
    },
    {
      name: 'Cloud & Databases',
      description: 'Enterprise relational storage and cloud deployments.',
      skills: ['Oracle Cloud', 'Oracle Database'],
    },
    {
      name: 'Algorithms & Visualization',
      description: 'Turning abstract logic into intuitive visuals.',
      skills: ['Insertion Sort', 'Merge Sort', 'Algorithm Visualization'],
    },
  ] as SkillGroup[],
  experience: [
    {
      role: 'Frontend Development, UI/UX Design & AI Internship',
      organization: 'NSTP, NUST',
      period: 'June – Present',
      type: 'Internship',
      summary:
        'Building responsive interfaces with HTML/CSS/JS, designing UI mockups and interactive prototypes, and collaborating on AI-driven product solutions.',
    },
    {
      role: 'Web Development Internship',
      organization: 'Rhombix Technologies',
      period: 'Mar – Apr 2026',
      type: 'Internship',
      summary:
        'Developed clean, responsive web components and strengthened practical frontend architecture and delivery workflows.',
    },
    {
      role: 'Ambassador',
      organization: 'NUST Olympiad & Air Nexus',
      period: '2026',
      type: 'Ambassador',
      summary:
        'Represented flagship national tech and innovation events, driving student engagement and cross-campus outreach.',
    },
    {
      role: 'Admission Volunteer',
      organization: 'Rawalpindi Women University',
      period: '2026',
      type: 'Leadership',
      summary:
        'Guided prospective students and families through academic programs, admissions procedures, and campus onboarding.',
    },
    {
      role: 'Admission Campaign Lead',
      organization: 'Rawalpindi Women University',
      period: 'Jun – Sep 2025',
      type: 'Leadership',
      summary:
        'Led outreach coordination for the university admission drive and received an official appreciation letter for leadership and impact.',
    },
    {
      role: 'Ambassador',
      organization: 'RWU Rising Pakistan 5.0',
      period: 'Oct 2025 – Present',
      type: 'Ambassador',
      summary:
        'Championing student innovation, youth entrepreneurship, and community-led tech programs across campus.',
    },
  ] as ExperienceItem[],
  projectCategories: [
    'All',
    'AI & ML',
    'Web & Full-Stack',
    'Mobile & Hardware',
    'Systems & Algorithms',
  ] as ProjectCategory[],
  projects: [
    {
      id: 'am-i-safeband',
      title: 'AM I (SafeBand)',
      subtitle: 'Final Year Project · Wearable SOS Safety Band',
      category: 'Mobile & Hardware',
      featured: true,
      image: '/src/assets/images/project_safeband_wearable_1797761954206.jpg',
      imageAlt: 'Minimalist matte navy wearable SOS safety band with a coral emergency button on cream stone',
      summary:
        'A connected wearable SOS safety band combining low-power ESP32-C3 hardware, Bluetooth Low Energy, Flutter, Firebase, and AI route-anomaly detection.',
      details:
        'Designed to improve personal safety through instant emergency alerts and proactive monitoring. The hardware wristband communicates over BLE with a companion Flutter app backed by Firebase, while an AI route-anomaly model flags unusual travel deviations in real time.',
      tech: ['ESP32-C3', 'BLE', 'Flutter', 'Firebase', 'AI Anomaly Detection'],
    },
    {
      id: 'intelligent-client-assistant',
      title: 'Intelligent Client Assistant',
      subtitle: 'Retrieval-Augmented Generation (RAG) Chatbot',
      category: 'AI & ML',
      featured: true,
      image: '/src/assets/images/project_rag_knowledge_1797761955360.jpg',
      imageAlt: 'Layered frosted cream document index sheets in a deep navy organizer with a teal bookmark tab',
      summary:
        'A grounded conversational assistant powered by Retrieval-Augmented Generation, natural language processing, and Python for accurate client support.',
      details:
        'Indexes domain documents into retrievable context windows so answers remain grounded in real knowledge bases rather than generic guesses—combining semantic search, prompt structuring, and NLP preprocessing.',
      tech: ['RAG', 'NLP', 'Python'],
    },
    {
      id: 'imagepro-analyzer',
      title: 'ImagePro Analyzer',
      subtitle: 'AI Image Quality Analyzer',
      category: 'AI & ML',
      featured: true,
      image: '/src/assets/images/project_vision_analyzer_1797761955127.jpg',
      imageAlt: 'Optical glass prism refracting teal and coral light across cream matte paper on navy',
      summary:
        'An interactive computer vision web app evaluating image sharpness, exposure, and quality metrics with visual diagnostics.',
      details:
        'Built with Python, Streamlit, and Computer Vision techniques to give fast, interpretable feedback on image clarity and visual attributes through an approachable web interface.',
      tech: ['Python', 'Streamlit', 'Computer Vision'],
    },
    {
      id: 'bank-records-system',
      title: 'Bank Records Management System',
      subtitle: 'Full-Stack Enterprise Banking App',
      category: 'Web & Full-Stack',
      summary:
        'Full-stack relational records system engineered on Oracle Database for structured account management, queries, and reporting.',
      details:
        'Implements normalized relational schemas, secure transaction workflows, and clean management interfaces backed by Oracle Database.',
      tech: ['Oracle', 'SQL', 'Full-Stack'],
    },
    {
      id: 'heart-disease-classification',
      title: 'Heart Disease Classification',
      subtitle: 'Supervised Machine Learning Pipeline',
      category: 'AI & ML',
      summary:
        'Predictive classification workflow in Python preprocessing clinical features to classify heart disease risk.',
      details:
        'Covers exploratory analysis, feature scaling, train/test evaluation, and comparative supervised classification metrics.',
      tech: ['Python', 'ML', 'Classification'],
    },
    {
      id: 'housing-data-analysis',
      title: 'Housing Data Analysis',
      subtitle: 'Exploratory Data Science Study',
      category: 'AI & ML',
      summary:
        'Data preprocessing and statistical analysis exploring pricing drivers, correlations, and distributions in housing datasets.',
      details:
        'Transforms raw housing records into clean, visualized insights examining location, size, and value patterns.',
      tech: ['Python', 'Data Preprocessing', 'Analysis'],
    },
    {
      id: 'sorting-visualizer',
      title: 'Sorting Algorithm Visualizer',
      subtitle: 'Interactive Algorithm Education Tool',
      category: 'Systems & Algorithms',
      summary:
        'Visual step-by-step demonstration of Insertion Sort and Merge Sort to help students grasp time complexity and behavior.',
      details:
        'Animates comparisons, swaps, and divide-and-conquer merges so learners can inspect algorithm mechanics directly in the browser.',
      tech: ['Insertion Sort', 'Merge Sort', 'Visualization'],
    },
    {
      id: 'ch-bank-atm',
      title: 'CH BANK – Simulated ATM',
      subtitle: 'Low-Level Systems Simulation',
      category: 'Systems & Algorithms',
      summary:
        'Simulated ATM interface bridging x86 Assembly (MASM) logic with C, C++, and a custom Win32 DLL.',
      details:
        'Demonstrates low-level memory management, calling conventions, and cross-language integration across Assembly and native Windows libraries.',
      tech: ['x86 Assembly', 'C', 'C++', 'Win32 DLL'],
    },
    {
      id: 'github-repo-dashboard',
      title: 'GitHub Repository Intelligence Dashboard',
      subtitle: 'API Analytics Interface',
      category: 'Web & Full-Stack',
      summary:
        'Interactive dashboard consuming GitHub REST APIs to surface repository activity, metadata, and developer insights.',
      details:
        'Fetches and organizes real-time repository data into clear visual summaries designed for quick project evaluation.',
      tech: ['JavaScript', 'REST APIs', 'UI/UX'],
    },
    {
      id: 'shortest-path-optimizer',
      title: 'Shortest Path & Route Optimization System',
      subtitle: 'Graph Algorithms in C++',
      category: 'Systems & Algorithms',
      summary:
        'C++ route solver computing optimal paths across weighted networks using classic graph traversal and shortest-path algorithms.',
      details:
        'Models nodes, edges, and travel weights cleanly to evaluate route efficiency and minimize total path cost.',
      tech: ['C++', 'Graph Algorithms'],
    },
    {
      id: 'bug-management-system',
      title: 'Bug Management System',
      subtitle: 'MERN Stack Issue Tracker',
      category: 'Web & Full-Stack',
      summary:
        'Full-stack issue tracking platform allowing teams to log, assign, filter, and resolve software defects cleanly.',
      details:
        'Connects a responsive React interface with a Node.js API and MongoDB persistence for streamlined bug lifecycle workflows.',
      tech: ['React', 'Node.js', 'MongoDB'],
    },
    {
      id: 'mini-search-engine',
      title: 'Mini Search Engine',
      subtitle: 'Information Retrieval with TF-IDF',
      category: 'AI & ML',
      summary:
        'Lightweight document search engine ranking relevant results from text collections using TF-IDF scoring.',
      details:
        'Tokenizes text corpora, builds term-frequency inverse-document-frequency vectors, and returns ranked matches for user queries.',
      tech: ['Python', 'TF-IDF', 'NLP'],
    },
    {
      id: 'neural-network-scratch',
      title: 'Neural Network from Scratch',
      subtitle: 'First-Principles Deep Learning',
      category: 'AI & ML',
      summary:
        'A neural network implemented from the ground up in Python covering forward propagation, loss, and backpropagation math.',
      details:
        'Built without high-level ML abstractions to master activation functions, gradients, and weight updates firsthand.',
      tech: ['Python', 'Neural Networks'],
    },
    {
      id: 'ecommerce-web-modules',
      title: 'E-Commerce & Web Modules',
      subtitle: 'Modular Frontend & Backend Components',
      category: 'Web & Full-Stack',
      summary:
        'Collection of responsive storefront interfaces, cart flows, and database-backed web modules.',
      details:
        'Combines semantic HTML5, CSS3, and JavaScript interfaces with MySQL and Firebase data storage for reusable e-commerce patterns.',
      tech: ['JavaScript', 'HTML5', 'CSS3', 'MySQL', 'Firebase'],
    },
  ] as ProjectItem[],
  achievementStats: [
    {label: 'Certifications & Workshops', value: 5},
    {label: 'Awards & Honors', value: 8},
    {label: 'Leadership & Ambassador Roles', value: 11},
    {label: 'Featured Projects', value: 14},
  ] as AchievementStat[],
  certifications: [
    {title: 'Google UI/UX Design Certificate', meta: 'Design & Prototyping'},
    {title: 'Agile Development Certification', meta: 'Software Delivery'},
    {title: 'Web Designing Course', meta: '3 months · Grade A+'},
    {title: 'E-Commerce Course', meta: '3 months · Grade A+'},
    {title: 'AI Integration & Embedding Techniques Workshop', meta: '3 days · Applied AI'},
  ],
  awards: [
    {title: '3rd Position – Poster Presentation', meta: 'International Symposium 2026'},
    {title: 'Winner – Riphah University Arts Manifesto', meta: '2024'},
    {title: 'Best Poster Making Certificate', meta: 'International Girls Day'},
    {title: '3rd Position – Group Singing', meta: 'Co-Curricular Award'},
    {title: '2nd Position – Skit', meta: 'Dramatic Arts Award'},
    {title: '3rd Position – Crafting', meta: 'Creative Arts Award'},
    {title: '3rd Position – Urdu Language Competition', meta: 'Literary Award'},
    {title: 'Appreciation Letter', meta: 'Admission Campaign Leadership'},
  ],
  leadership: [
    {role: 'President', org: 'RWU Entrepreneurship and Innovation Society'},
    {role: 'Director', org: 'RWU Creative Arts & Dramatic Society'},
    {role: 'Director', org: 'RWU Science Society'},
    {role: 'Head of Idea Forge', org: 'Innovation Hub'},
    {role: 'Lead', org: 'International AI Symposium 2025 & 2026'},
    {role: 'Lead', org: 'International Conference of Science & Social Sciences 2026'},
    {role: 'General Secretary Events', org: 'RWU Student Council'},
    {
      role: 'Ambassador',
      org: 'NUST Olympiad 2026, Air Nexus 2026, Good Will Kaniz Foundation & RWU Rising Pakistan 5.0',
    },
  ],
  interests: ['Reading', 'Badminton', 'Innovation', 'Problem Solving', 'Creativity'],
  contact: {
    eyebrow: 'Get in Touch',
    heading: "Let's build something thoughtful together.",
    description:
      'Whether you are hiring for an AI/ML or frontend internship, planning a tech collaboration, or asking for student portfolio tips, feel free to reach out.',
    email: 'laraibsajjad1417@gmail.com',
    links: [
      {
        label: 'Email',
        value: 'laraibsajjad1417@gmail.com',
        href: 'mailto:laraibsajjad1417@gmail.com',
        external: false,
      },
      {
        label: 'LinkedIn',
        value: 'linkedin.com/in/laraib-s-ls002005',
        href: 'https://www.linkedin.com/in/laraib-s-ls002005',
        external: true,
      },
      {
        label: 'GitHub',
        value: 'github.com/laraibsajjad2026',
        href: 'https://github.com/laraibsajjad2026',
        external: true,
      },
      {
        label: 'Portfolio',
        value: 'laraib-sajjad-dev.lovable.app',
        href: 'https://laraib-sajjad-dev.lovable.app/',
        external: true,
      },
    ] as ContactLink[],
  },
  chatbot: {
    title: "Ask Laraib's AI",
    subtitle: 'English, Urdu & Roman Urdu supported',
    welcome:
      "Assalam-o-Alaikum! I'm Laraib's AI assistant. Ask me anything about her skills, projects, experience, certifications, or how to get in touch — in English, Urdu, or Roman Urdu.",
    suggestedQuestions: [
      "What are Laraib's skills?",
      'Tell me about her projects',
      'What certificates does she have?',
      'How can I contact her?',
    ],
    inputPlaceholder: 'Ask in English, Urdu, or Roman Urdu...',
    disclaimer:
      "Answers come from Laraib's profile sheet and documents; web search is used only for general topics.",
    maxMessageLength: 1000,
  },
};
