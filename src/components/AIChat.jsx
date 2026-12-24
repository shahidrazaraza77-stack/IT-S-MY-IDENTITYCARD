
import { useState } from "react";
import { PLANET_INFO, PROFILE } from "../data/portfolioData";
import "./AIChat.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/chat";

function localFallbackAnswer(questionText) {
  const q = questionText.toLowerCase();
  if (q.includes("skill") || q.includes("technology") || q.includes("tech")) {
    return { reply: `Shahid's technical toolkit includes: ${PLANET_INFO.mercury.skills.join(", ")}.`, suggestedPlanet: "mercury" };
  }
  if (q.includes("project") || q.includes("work")) {
    return { reply: PLANET_INFO.earth.projects.map((p) => `${p.title} (${p.status}): ${p.description}`).join("\n\n"), suggestedPlanet: "earth" };
  }
  if (q.includes("education") || q.includes("college") || q.includes("school")) {
    return { reply: PLANET_INFO.venus.entries.map((e) => `${e.level} — ${e.place} (${e.year})`).join("\n"), suggestedPlanet: "venus" };
  }
  if (q.includes("certificate") || q.includes("certification")) {
    return { reply: PLANET_INFO.jupiter.items.join("\n"), suggestedPlanet: "jupiter" };
  }
  if (q.includes("mission") || q.includes("roadmap") || q.includes("goal") || q.includes("future")) {
    return { reply: PLANET_INFO.mars.points.join("\n"), suggestedPlanet: "mars" };
  }
  if (q.includes("contact") || q.includes("email") || q.includes("linkedin") || q.includes("github") || q.includes("instagram")) {
    return { reply: `Email: ${PROFILE.email}\nLinkedIn: ${PROFILE.linkedin}\nGitHub: ${PROFILE.github}\nInstagram: ${PROFILE.instagram}`, suggestedPlanet: "neptune" };
  }
  return { reply: `${PROFILE.name} — ${PROFILE.title}. Ask me about his skills, education, projects, certifications, or contact details.`, suggestedPlanet: "uranus" };
}

const suggestions = [
  "Tell me about your projects",
  "What are your technical skills?",
  "Tell me about your education",
];

export default function AIChat({ onNavigate, onOpenChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm Shahid's Portfolio Assistant. Ask me about his skills, projects, education or certifications.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  async function sendMessage(text = message) {
    const question = text.trim();

    if (!question || loading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: question },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          planet: data.suggestedPlanet,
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
              <div
                key={index}
                className={`ai-message ${item.role}`}
              >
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

            {loading && (
              <div className="ai-message assistant">
                Thinking...
              </div>
            )}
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

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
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
          <img
            src="/images/ai-assistant.webp"
            alt="AI Portfolio Assistant"
          />
        )}
      </button>

    </div>
  );
}
