export const PROFILE = {
  name: "MD Shahid Raza",
  title: "AIML ENGINEER",
  location: "India",
  email: "shahidrazaraza77@gmail.com",
  linkedin: "https://www.linkedin.com/in/md-shahid-raza-0a3913297/",
  github: "https://github.com/shahidrazaraza77-stack",
  instagram: "https://www.instagram.com/al_shahid_786_/",
  resume: "/resume/md-shahid-raza-resume.pdf",
  summary:
    "BTech Computer Science and Engineering student specializing in Artificial Intelligence and Machine Learning. Passionate about building intelligent AI applications using Machine Learning, Generative AI, LLMs and Agentic AI.",
};

// Top navigation shortcuts. target = planet id, or "home" to return to the full solar system.
export const QUICK_LINKS = [
  { label: "Explore Universe", target: "home" },
  { label: "About", target: "uranus" },
  { label: "Skills", target: "mercury" },
  { label: "Projects", target: "earth" },
  { label: "Experience", target: "mars" },
  { label: "Contact", target: "neptune" },
];

// Technical categories — Mercury and Uranus
export const TECH_CATEGORIES = [
  {
    name: "programming_languages",
    items: ["Python", "C++", "SQL", "JavaScript"],
  },
  {
    name: "frontend_development",
    items: ["HTML5", "CSS3", "React.js", "Vite", "Tailwind CSS"],
  },
  {
    name: "backend_development",
    items: ["FastAPI", "Node.js", "Express.js", "REST APIs"],
  },
  {
    name: "ai_assisted_web_development",
    items: ["AI-powered Web Development", "AI-assisted Coding"],
  },
  {
    name: "machine_learning",
    items: [
      "Scikit-learn",
      "XGBoost",
      "SHAP",
      "Feature Engineering",
      "Model Evaluation",
    ],
  },
  {
    name: "deep_learning",
    items: ["Neural Networks", "Deep Learning", "PyTorch"],
  },
  {
    name: "generative_ai",
    items: [
      "Large Language Models (LLMs)",
      "Retrieval-Augmented Generation (RAG)",
      "LangChain",
      "LangGraph",
      "Gemini",
      "Groq",
    ],
  },
  {
    name: "agentic_ai",
    items: [
      "AI Agents",
      "Agentic Workflows",
      "Tool Calling",
      "Multi-Agent Systems",
    ],
  },
  {
    name: "databases",
    items: ["SQL", "Supabase", "MongoDB", "ChromaDB"],
  },
  {
    name: "tools_and_mlops",
    items: ["Docker", "MLflow", "Git", "Streamlit", "Postman"],
  },
];

const skills = Array.from(new Set(TECH_CATEGORIES.flatMap((c) => c.items)));

const certifications = [
  "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional",
  "Agentic AI Certified Foundations Associate (Oracle)",
  "Microsoft Certified: Fabric Data Engineer Associate",
  "Oracle Cloud Infrastructure Certified AI Foundations Associate",
  "BCG: Data Science Job Simulation",
  "Tata: GenAI Powered Data Analytics Job Simulation",
  "Walmart USA: Advanced Software Engineering Job Simulation",
  "Deloitte: Data Analytics Job Simulation",
];

// Extra Curricular Activities — Saturn
const extracurricularActivities = [
  {
    name: "Sports & Discipline",
    items: [
      "Badminton Zonal Selection",
      "Consistent Practice & Competitive Spirit",
    ],
    description:
      "Sports have taught me discipline, patience and the importance of consistent effort. My badminton zonal selection represents my dedication to practice, competition and personal improvement.",
  },
  {
    name: "Technical & Creative",
    items: [
      "AI and Machine Learning projects",
      "AI-powered application development",
      "Generative AI experimentation",
      "Exploring new frameworks and technologies",
      "Building practical software solutions",
    ],
    description:
      "I enjoy turning ideas into practical applications. Through AI, Machine Learning and software development, I continuously explore creative ways to solve real-world problems.",
  },
  {
    name: "Teamwork & Participation",
    items: [
      "Collaborative academic project development",
      "Team-based problem-solving",
      "Sharing technical ideas",
      "Learning through collaboration",
      "Participating in academic and technical activities",
    ],
    description:
      "I believe meaningful achievements are often built through collaboration. Working with others helps me exchange ideas, solve problems and develop stronger communication and teamwork skills.",
  },
  {
    name: "Learning & Personal Growth",
    items: [
      "Japanese language learning",
      "JLPT N5 preparation (Ongoing)",
      "Continuous AI and technology learning",
      "Programming practice",
      "Personal skill development",
    ],
    description:
      "Learning is a continuous journey. Alongside engineering and AI, I am exploring the Japanese language and developing the discipline to grow beyond my comfort zone.",
  },
];
export const PLANET_INFO = {
  mercury: {
    title: "Technical Skills",
    subtitle: "Languages, frameworks, databases and tools",
    teaser: `${skills.length} technologies stored here`,
    skills,
  },
  venus: {
    title: "Education",
    subtitle: "Academic journey so far",
    teaser: "TIT Excellence · DAV Public School · St. Paul's Modern School",
    entries: [
      {
        level: "Bachelor of Technology (B.Tech) — Computer Science and Engineering",
        place: "TIT Excellence",
        year: "Expected 2028",
        highlight: "Specialization: Artificial Intelligence and Machine Learning (Currently Pursuing)",
      },
      {
        level: "Higher Secondary Education — Class XII",
        place: "DAV Public School, Sawang, Jharkhand, India",
        year: "2023–2024",
      },
      {
        level: "Secondary Education — Class X",
        place: "St. Paul's Modern School, Bokaro Thermal, Jharkhand, India",
        year: "2020–2021",
      },
    ],
  },
  earth: {
    title: "Projects",
    subtitle: "AI, Machine Learning and full-stack applications",
    teaser: "3 AI & ML projects stored here",
    projects: [
      {
        title: "Intelligent Predictive Maintenance System",
        status: "DEVELOPED",
        subtitle: "Machine Learning-Based Industrial Equipment Failure Prediction",
        description:
          "An intelligent predictive maintenance system that uses machine learning to predict potential industrial equipment failures using operational sensor data. It combines supervised failure prediction, anomaly detection and explainable AI to help understand equipment health and maintenance risks.",
        tech: [
          "Python",
          "Scikit-learn",
          "XGBoost",
          "SHAP",
          "Isolation Forest",
          "FastAPI",
          "Streamlit",
          "MLflow",
          "Docker",
        ],
        role: "Machine Learning and AI Application Development",
        dataset: "UCI AI4I 2020 Predictive Maintenance Dataset",
        features: [
          "Predictive equipment failure classification (Accuracy: 98.6%, Precision: 83.3%, Recall: 73.5%, F1-score: 78.1%)",
          "Sensor-based machine learning on UCI AI4I 2020 dataset",
          "Anomaly detection using Isolation Forest",
          "Explainable predictions using SHAP",
          "REST API prediction endpoint with FastAPI",
          "Interactive Streamlit dashboard",
          "MLflow experiment tracking and model registry",
          "Docker-based application deployment",
        ],
        live: "https://predictive-maintenance-streamlit.onrender.com",
        github: "https://github.com/shahidrazaraza77-stack/INTELLIGENCE-PREDICTIVE-MAINTENANCE",
      },
      {
        title: "KnowFlow AI",
        status: "ACTIVE",
        subtitle: "AI-Powered Document Intelligence and Retrieval-Augmented Generation",
        description:
          "An AI-powered document intelligence application designed to help users upload documents, retrieve relevant information and interact with their knowledge base through conversational AI.",
        tech: [
          "React",
          "TypeScript",
          "Vite",
          "FastAPI",
          "Python",
          "LangChain",
          "ChromaDB",
          "Gemini / Groq",
        ],
        role: "Full-Stack AI Application Development",
        features: [
          "Document upload and processing",
          "Document chunking and vector storage",
          "Semantic search & Retrieval-Augmented Generation",
          "Conversational question answering",
          "Persistent ChromaDB vector database",
          "FastAPI backend integration & duplicate document handling",
        ],
        github: "https://github.com/shahidrazaraza77-stack/KNOW-FLOW-AI-",
      },
      {
        title: "ExamNova AI",
        status: "LIVE",
        subtitle: "AI-Powered Placement and Examination Preparation Platform",
        description:
          "Full-stack AI-powered placement preparation platform offering AI-assisted resume feedback, personalized aptitude and DSA practice, Google OAuth authentication, and Supabase/PostgreSQL data persistence.",
        tech: [
          "Next.js",
          "React",
          "TypeScript",
          "Tailwind CSS",
          "Supabase",
          "Gemini",
        ],
        role: "Full-Stack AI Application Development",
        features: [
          "AI-assisted resume feedback & ATS optimization",
          "Personalized aptitude & DSA practice",
          "Google OAuth authentication via Supabase",
          "PostgreSQL data persistence",
        ],
        live: "https://exam-nova-six.vercel.app/",
        github: "https://github.com/shahidrazaraza77-stack/EXAM-NOVA-",
      },
    ],
  },
  mars: {
    title: "Future Mission & Career Roadmap",
    subtitle: "MY VISION · MY AMBITION · MY NEXT FRONTIER",
    teaser: "5-Mission Roadmap · Target 2028 AI Engineer & FDE",
    role: "FUTURE AIML ENGINEER",
    company: "MY NEXT FRONTIER",
    period: "Target: 2028",
    stack: "AI Engineer | Forward Deployed Engineer",
    status: "FUTURE GOAL",
    points: [
      "Mission 001: Become an AIML Engineer (ML, DL, Neural Networks, PyTorch, Explainable AI).",
      "Mission 002: Master Generative AI & Agentic AI (LLMs, Advanced RAG, Fine-Tuning, LangGraph).",
      "Mission 003: Become a Production AI Engineer (FastAPI, Docker, MLOps, LLMOps, Cloud).",
      "Mission 004: Prepare for Global Engineering Careers (DSA, System Design, AI/FDE roles).",
      "Mission 005: 2028 Career Launch — B.Tech Graduation and Full-Time Engineering Career.",
    ],
  },
  jupiter: {
    title: "Certifications & Achievements",
    subtitle: "Learning milestones and recognition",
    teaser: `${certifications.length} certifications and achievements`,
    items: certifications,
  },
 saturn: {
  title: "Extra Curricular Activities",
  subtitle: "Every Achievement Begins With A Step",
  teaser: "Sports, technical creativity, teamwork and continuous learning",
  categories: extracurricularActivities,
},
 uranus: {
  title: "Summary",
  subtitle: PROFILE.title,
  teaser: "AIML Engineering profile & vision",

  summary: `MD Shahid Raza is a Bachelor of Technology student in Computer Science and Engineering, specializing in Artificial Intelligence and Machine Learning at TIT Excellence. Expected graduation: 2028.

My technical interests span Python, C++, SQL, Machine Learning, Deep Learning, Generative AI, Large Language Models and AI-powered web development. I enjoy combining frontend, backend and AI technologies to develop intelligent applications.

I have developed KnowFlow AI, an AI-powered document intelligence and RAG application, and an Intelligent Predictive Maintenance System using XGBoost, SHAP, FastAPI, MLflow and Docker.

My career direction is focused on AIML Engineering and AI Engineering, with a strong interest in Agentic AI, LLM applications, RAG systems and production-ready intelligent solutions.`,

  facts: [],
},
  neptune: {
    title: "LET'S CONNECT",
    subtitle: "OPEN TO LEARNING, COLLABORATION & OPPORTUNITIES",
    teaser: "Email, LinkedIn, GitHub, Instagram and resume",
  },
};

// The Sun = the Welcome page. Numbers are counted from the data above (nothing invented).
const PLANET_IDS = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];

PLANET_INFO.sun = {
  title: "Welcome",
  subtitle: "Welcome to Shahid's Digital Universe",
  teaser: "Introduction & profile",
  greeting: "Welcome to Shahid's Digital Universe.",
  intro: PROFILE.summary,
  stats: [
    { value: 3, label: "Projects" },
    { value: 20, suffix: "+", label: "Technical Skills" },
    { value: certifications.length, label: "Certifications" },
    { value: 2028, label: "Expected Graduation" },
  ],
 legend: PLANET_IDS.map((id) => ({
  id,
  name: id.charAt(0).toUpperCase() + id.slice(1),
  stores: PLANET_INFO[id].title,
  description: PLANET_INFO[id].teaser,
})),
};