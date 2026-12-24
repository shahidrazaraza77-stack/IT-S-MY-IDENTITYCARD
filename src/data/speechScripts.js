// Turns written text into text that text-to-speech reads naturally.
export function speakable(text = "") {
  return String(text ?? "")
    .replace(/\s*\(([^)]*)\)/g, (_, inner) =>
      /^[A-Z]{2,6}$/.test(inner) ? "" : ` ${inner}`
    )
    .replace(/(\w)–(\w)/g, "$1 to $2")
    .replace(/\s–\s/g, ", ")
    .replace(/Class XII\b/g, "Class twelve")
    .replace(/Class X\b/g, "Class ten")
    .replace(/Pvt\. Ltd\./g, "Private Limited")
    .replace(/\bDP-700\b/g, "D P 700")
    .replace(/\bLLMs\b/g, "L L Ms")
    .replace(/\bLLM\b/g, "L L M")
    .replace(/\bMLOps\b/g, "M L Ops")
    .replace(/\b(BCA|HDCA|TCS|AIIT|CCC|CGPA|MERN|IT|AIML|SQL|RAG|NLP|TIT)\b/g, (m) =>
      m.split("").join(" ")
    )
    .replace(/\bAPIs\b/g, "A P Is")
    .replace(/\bAPI\b/g, "A P I")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// One sentence: text is shown in the caption, say is what voice reads.
const S = (text, say) => ({
  text,
  say: say ?? speakable(text),
});

const builders = {
  sun: () => [
    S("Welcome to Shahid's Digital Universe."),
    S(
      "I'm MD Shahid Raza, an aspiring AIML Engineer passionate about Artificial Intelligence, Machine Learning, Deep Learning and Generative AI."
    ),
    S(
      "I enjoy building intelligent applications by combining AI models, modern web technologies and production-ready tools."
    ),
    S("Let's explore my education, technical skills, projects and certifications."),
  ],

  mercury: () => [
    S("Welcome to Mercury, my technical skills center."),
    S("My technical foundation includes Python, C++, SQL and JavaScript."),
    S(
      "In web development, I work with HTML, CSS, React and Vite, along with FastAPI and REST APIs."
    ),
    S("My machine learning toolkit includes Scikit-learn, XGBoost and SHAP."),
    S("I am also developing my knowledge of Deep Learning and PyTorch."),
    S(
      "In Generative AI, I work with LLMs, Retrieval-Augmented Generation, LangChain, LangGraph, Gemini and Groq."
    ),
    S(
      "My development and MLOps tools include ChromaDB, Docker, MLflow, Git and Streamlit."
    ),
  ],

  venus: () => [
    S("Welcome to Venus, the home of my educational journey."),
    S("Every page here represents a step towards the person I aspire to become."),
    S(
      "I am pursuing a Bachelor of Technology in Computer Science and Engineering, specializing in Artificial Intelligence and Machine Learning, at TIT Excellence."
    ),
    S("My expected graduation year is 2028."),
    S(
      "My academic journey began at St. Paul's Modern School in Bokaro Thermal, followed by my higher secondary education at DAV Public School, Sawang, Jharkhand."
    ),
    S(
      "I am passionate about Artificial Intelligence, Machine Learning, Deep Learning, Generative AI and building intelligent applications."
    ),
    S("Between the pages of time, my dreams take flight."),
    S("Each lesson a star, each challenge a light."),
    S("I walk through knowledge, with courage as my guide,"),
    S("building tomorrow, with curiosity by my side."),
    S("Thank you for exploring my educational journey."),
    S(
      "Remember, the greatest achievement is not reaching the final page, but having the courage to keep writing your story."
    ),
  ],

  earth: () => [
    S("Welcome to Earth, my project showcase."),
    S(
      "I'm MD Shahid Raza, an aspiring AIML Engineer passionate about building intelligent applications through Machine Learning, Generative AI and modern software technologies."
    ),
    S(
      "My first featured project is the Intelligent Predictive Maintenance System. It uses machine learning to predict industrial equipment failures, detect anomalies and explain predictions using SHAP. The system integrates XGBoost, FastAPI, Streamlit, MLflow and Docker."
    ),
    S(
      "My second project is KnowFlow AI, an AI-powered document intelligence application. It combines document processing, semantic search and Retrieval-Augmented Generation to help users interact with their documents using conversational AI."
    ),
    S(
      "My third project is ExamNova AI, an AI-powered placement preparation platform offering AI-assisted resume feedback and personalized aptitude and D S A practice."
    ),
    S(
      "These projects represent my journey in Machine Learning, Generative AI, backend development and production-oriented AI applications."
    ),
    S("I believe the best way to learn engineering is to turn knowledge into practical solutions."),
    S("Thank you for exploring my projects."),
  ],

  mars: () => [
    S("Welcome to Mars, my future mission and career roadmap."),
    S(
      "I am MD Shahid Raza, an aspiring AIML Engineer pursuing a B.Tech in Computer Science and Engineering with a specialization in Artificial Intelligence and Machine Learning at TIT Excellence. My expected graduation year is 2028."
    ),
    S(
      "My first mission is to become a strong AIML Engineer by advancing my knowledge of Machine Learning, Deep Learning, neural networks and mathematical foundations."
    ),
    S(
      "My second mission is to master Generative AI and Agentic AI, including Transformers, Large Language Models, advanced Retrieval-Augmented Generation, fine-tuning and intelligent AI agents."
    ),
    S(
      "My third mission is to become a Production AI Engineer, developing skills in model deployment, inference optimization, MLOps, LLMOps, cloud infrastructure and scalable AI systems."
    ),
    S(
      "My fourth mission is to prepare for global engineering opportunities as an AI Engineer or Forward Deployed Engineer by strengthening problem-solving, computer science fundamentals, system design and communication."
    ),
    S(
      "My fifth mission is my 2028 career launch: completing my degree, becoming industry-ready and pursuing a full-time engineering opportunity."
    ),
    S(
      "This is not the end of my journey. It is the future I am preparing to build, one mission at a time."
    ),
  ],

  jupiter: () => [
    S("Welcome to Jupiter, the center of my certifications and learning milestones."),
    S(
      "My journey in Artificial Intelligence includes the Oracle Cloud Infrastructure 2025 Certified Generative AI Professional certification, the Oracle Agentic AI Certified Foundations Associate certification, and the Oracle Cloud Infrastructure Certified AI Foundations Associate certification."
    ),
    S(
      "I also hold the Microsoft Certified Fabric Data Engineer Associate certification, which reflects my interest in data engineering and building data-driven systems."
    ),
    S(
      "Beyond professional certifications, I have completed practical job simulations with Boston Consulting Group in Data Science, Tata Group in Data Visualisation and Analytics, Walmart USA in Advanced Software Engineering, and Deloitte in Data Analytics."
    ),
    S(
      "These achievements represent my continuous learning across Artificial Intelligence, Generative AI, Agentic AI, data engineering, data science and software development."
    ),
    S(
      "My goal is to keep turning knowledge into practical skills and building intelligent applications as I grow towards becoming an AIML Engineer."
    ),
  ],

  saturn: () => [
    S("Welcome to Saturn, the planet of activities, achievements and personal growth."),
    S("Here, every colour represents a different part of my journey beyond academics."),
    S(
      "Red represents sports and discipline. My badminton zonal selection reflects my commitment to practice, perseverance and competitive spirit."
    ),
    S(
      "Blue represents creativity and technical exploration. I enjoy building AI and Machine Learning projects, experimenting with Generative AI and transforming ideas into practical applications."
    ),
    S(
      "Green represents teamwork and collaboration. Through academic projects and shared problem-solving, I continue developing my ability to work with others."
    ),
    S(
      "Yellow represents learning and personal growth. Alongside my engineering studies, I am learning Japanese and preparing for JLPT N5."
    ),
    S(
      "Every achievement tells a story. Some are written through competition, some through creativity, and others through the courage to keep learning. This is my journey, one step at a time."
    ),
  ],

  uranus: () => [
    S("Welcome to Uranus, my professional profile."),
    S(
      "I'm MD Shahid Raza, an aspiring AIML Engineer pursuing Computer Science and Engineering with a specialization in Artificial Intelligence and Machine Learning."
    ),
    S(
      "My interests include Machine Learning, Deep Learning, Generative AI, Large Language Models and AI-powered web development."
    ),
    S(
      "Through projects such as KnowFlow AI and my Intelligent Predictive Maintenance System, I continue developing practical engineering skills."
    ),
    S(
      "My goal is to build intelligent, scalable and production-ready AI applications and grow as an AIML Engineer and AI Engineer."
    ),
    S("Beyond the limits of what I know, I build new dreams and watch them grow."),
    S("With every challenge, I learn to rise, and turn my vision into the skies."),
  ],

  neptune: () => [
    S("Welcome to Neptune, my professional contact center."),
    S(
      "I'm MD Shahid Raza, an aspiring AIML Engineer with a strong interest in Artificial Intelligence, Machine Learning, Generative AI and Agentic AI."
    ),
    S("Thank you for exploring my digital universe."),
    S(
      "You can connect with me through email, LinkedIn, GitHub or Instagram. I'm always interested in meeting technology professionals, developers, recruiters and fellow AI enthusiasts."
    ),
    S(
      "I'm open to meaningful technical discussions, learning opportunities and professional collaboration."
    ),
    S(
      "You can also explore my resume to learn more about my education, technical skills and professional journey."
    ),
    S("I look forward to connecting with you. Thank you for visiting."),
  ],
};

const cache = {};

export function getScript(id) {
  const key = builders[id] ? id : "sun";

  if (!cache[key]) {
    cache[key] = {
      id: key,
      sentences: builders[key](),
    };
  }

  return cache[key];
}
