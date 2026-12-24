import { useRef, useState } from "react";
import { PLANET_INFO, PROFILE, TECH_CATEGORIES } from "../data/portfolioData";
import "./AIChat.css";

const API_BASE = String(import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");
const CHAT_ENDPOINT = API_BASE ? `${API_BASE}/api/chat` : "";
const REQUEST_TIMEOUT_MS = 8000;

const VALID_PLANETS = new Set([
  "sun",
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
]);

const suggestions = [
  "Tell me about Shahid.",
  "Explain his AI/ML projects.",
  "What are his technical skills?",
  "What certifications does he hold?",
  "What are his career goals?",
  "How can I contact him?",
];

function localFallbackAnswer(questionText) {
  const q = questionText.toLowerCase();

  if (q.includes("examnova")) {
    const p = PLANET_INFO.earth.projects.find((x) =>
      x.title.toLowerCase().includes("examnova")
    );
    return {
      reply: `${p.title} (Status: ${p.status}): ${p.description}`,
      suggestedPlanet: "earth",
    };
  }

  if (q.includes("knowflow")) {
    const p = PLANET_INFO.earth.projects.find((x) =>
      x.title.toLowerCase().includes("knowflow")
    );
    return {
      reply: `${p.title} (Status: ${p.status}): ${p.description}`,
      suggestedPlanet: "earth",
    };
  }

  if (q.includes("predictive") || q.includes("maintenance") || q.includes("xgboost") || q.includes("shap")) {
    const p = PLANET_INFO.earth.projects.find((x) =>
      x.title.toLowerCase().includes("predictive")
    );
    return {
      reply: `${p.title} (Status: ${p.status}): ${p.description} Reported evaluation results on UCI AI4I 2020: Accuracy 98.6%, Precision 83.3%, Recall 73.5%, F1-score 78.1%.`,
      suggestedPlanet: "earth",
    };
  }

  if (q.includes("project") || q.includes("work") || q.includes("built")) {
    return {
      reply: PLANET_INFO.earth.projects
        .map((p) => `• ${p.title} [${p.status}]: ${p.description}`)
        .join("\n\n"),
      suggestedPlanet: "earth",
    };
  }

  if (q.includes("skill") || q.includes("technology") || q.includes("tech")) {
    const cats = TECH_CATEGORIES.map(
      (c) => `${c.name.replace(/_/g, " ")}: ${c.items.join(", ")}`
    ).join("\n");
    return {
      reply: `MD Shahid Raza's technical toolkit (${PLANET_INFO.mercury.skills.length} unique technologies, with PyTorch currently being learned):\n${cats}`,
      suggestedPlanet: "mercury",
    };
  }

  if (q.includes("education") || q.includes("college") || q.includes("school") || q.includes("study")) {
    return {
      reply: PLANET_INFO.venus.entries
        .map((e) => `• ${e.level} — ${e.place} (${e.year})`)
        .join("\n"),
      suggestedPlanet: "venus",
    };
  }

  if (q.includes("certificate") || q.includes("certification") || q.includes("simulation") || q.includes("oracle") || q.includes("microsoft")) {
    return {
      reply:
        "Shahid holds 4 professional certifications (Oracle OCI 2025 Generative AI Professional, Oracle Agentic AI Foundations Associate, Microsoft Certified: Fabric Data Engineer Associate, Oracle OCI AI Foundations Associate) and completed 3 job simulations (BCG Data Science, Tata GenAI Data Analytics, Walmart USA Advanced Software Engineering).",
      suggestedPlanet: "jupiter",
    };
  }

  if (q.includes("mission") || q.includes("roadmap") || q.includes("goal") || q.includes("future") || q.includes("career") || q.includes("2028")) {
    return {
      reply: `Future Mission & Career Roadmap (Target 2028):\n${PLANET_INFO.mars.points.join("\n")}`,
      suggestedPlanet: "mars",
    };
  }

  if (q.includes("extra") || q.includes("activity") || q.includes("activities") || q.includes("badminton") || q.includes("japanese") || q.includes("jlpt")) {
    return {
      reply:
        "Beyond academics, Shahid achieved Badminton Zonal Selection, enjoys AI/ML technical & creative learning, collaborative teamwork, and ongoing Japanese language learning (JLPT N5 preparation).",
      suggestedPlanet: "saturn",
    };
  }

  if (q.includes("contact") || q.includes("email") || q.includes("linkedin") || q.includes("github") || q.includes("instagram")) {
    return {
      reply: `Email: ${PROFILE.email}\nLinkedIn: ${PROFILE.linkedin}\nGitHub: ${PROFILE.github}\nInstagram: ${PROFILE.instagram}\nLocation: ${PROFILE.location}`,
      suggestedPlanet: "neptune",
    };
  }

  if (q.includes("about") || q.includes("who is") || q.includes("shahid") || q.includes("profile")) {
    return {
      reply: `${PROFILE.name} is an aspiring ${PROFILE.title} pursuing B.Tech CSE (AI & ML) at TIT Excellence (expected 2028), focused on AI Engineering, Machine Learning, Generative AI, and Forward Deployed Engineering.`,
      suggestedPlanet: "uranus",
    };
  }

  if (/^(hi|hello|hey|namaste)\b/i.test(q)) {
    return {
      reply:
        "Hello! I'm Cosmic Assistant, MD Shahid Raza's Portfolio Guide. Ask me about his skills, education, projects, certifications, career goals, or contact details.",
      suggestedPlanet: "sun",
    };
  }

  return {
    reply:
      "I'm Cosmic Assistant for Shahid's Digital Universe. Ask me about MD Shahid Raza's skills, education, AI/ML projects, certifications, future 2028 goals, activities, or contact details.",
    suggestedPlanet: null,
  };
}

export default function AIChat({ onNavigate, onOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm Cosmic Assistant, MD Shahid Raza's Portfolio Guide. Ask me about his skills, projects, education, certifications, or career goals.",
    },
  ]);
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef(false);

  async function sendMessage(text = message) {
    const question = String(text ?? "").trim();
    if (!question || loading || inFlightRef.current) return;

    inFlightRef.current = true;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setMessage("");
    setLoading(true);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      if (!CHAT_ENDPOINT) {
        throw new Error("API base URL not configured");
      }

      const response = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok || !data?.success || typeof data?.reply !== "string") {
        throw new Error(data?.message || "Invalid backend response");
      }

      const planet = VALID_PLANETS.has(data.suggestedPlanet)
        ? data.suggestedPlanet
        : null;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          planet,
        },
      ]);
    } catch {
      const fallback = localFallbackAnswer(question);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: fallback.reply,
          planet: fallback.suggestedPlanet,
        },
      ]);
    } finally {
      clearTimeout(timer);
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function toggleChat() {
    const next = !isOpen;
    setIsOpen(next);
    onOpenChange?.(next);
  }

  function closeChat() {
    setIsOpen(false);
    onOpenChange?.(false);
  }

  return (
    <div className="ai-chat-container">
      {/* CHAT WINDOW */}
      {isOpen && (
        <section className="ai-chat-window">
          <header className="ai-chat-header">
            <div>
              <h3>Cosmic Assistant</h3>
              <span>Portfolio Guide</span>
            </div>

            <button
              className="ai-chat-close"
              onClick={closeChat}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          {/* MESSAGES */}
          <div className="ai-chat-messages">
            {messages.map((item, index) => (
              <div key={index} className={`ai-message ${item.role}`}>
                <p>{item.text}</p>

                {item.planet && (
                  <button
                    className="ai-explore-button"
                    onClick={() => {
                      onNavigate?.(item.planet);
                      closeChat();
                    }}
                  >
                    Explore {item.planet}
                  </button>
                )}
              </div>
            ))}

            {loading && <div className="ai-message assistant">Thinking...</div>}
          </div>

          {/* SUGGESTIONS */}
          <div className="ai-suggestions">
            {messages.length === 1 &&
              suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                  disabled={loading}
                >
                  {suggestion}
                </button>
              ))}
          </div>

          {/* INPUT */}
          <form
            className="ai-chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about Shahid..."
              disabled={loading}
            />

            <button type="submit" disabled={loading || !message.trim()}>
              ↑
            </button>
          </form>
        </section>
      )}

      {/* ROBOT IMAGE TOGGLE BUTTON */}
      <button
        className="ai-chat-toggle"
        onClick={toggleChat}
        aria-label={isOpen ? "Close portfolio assistant" : "Open portfolio assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <span className="ai-toggle-close-icon">×</span>
        ) : (
          <img src="/images/ai-assistant.webp" alt="AI Portfolio Assistant" />
        )}
      </button>
    </div>
  );
}
