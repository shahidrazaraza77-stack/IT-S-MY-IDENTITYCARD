import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { PROFILE, PLANET_INFO } from "../src/data/portfolioData.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:4173",
  "https://shahid-digital-universe.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json());

// Backend health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "MD Shahid Raza Portfolio AI Backend is running!",
  });
});

// Portfolio Assistant
function getPortfolioAnswer(message) {
  const question = message.toLowerCase();

  // Skills
  if (question.includes("skill") || question.includes("technology") || question.includes("tech stack")) {
    return {
      answer: `MD Shahid Raza's technical toolkit includes: ${PLANET_INFO.mercury.skills.join(", ")}.`,
      planet: "mercury",
    };
  }

  // Projects
  if (question.includes("project") || question.includes("work")) {
    const projects = PLANET_INFO.earth.projects;

    const details = projects
      .map((project) => {
        const link = project.live || project.github || "";
        return `${project.title} (${project.status}): ${project.description}${link ? ` Link: ${link}` : ""}`;
      })
      .join("\n\n");

    return {
      answer: `Here are Shahid's AI & ML projects:\n\n${details}`,
      planet: "earth",
    };
  }

  // Education
  if (question.includes("education") || question.includes("college") || question.includes("study") || question.includes("school")) {
    const education = PLANET_INFO.venus.entries;

    const details = education
      .map((item) => `${item.level} - ${item.place} (${item.year}) ${item.highlight || ""}`.trim())
      .join("\n");

    return {
      answer: `Shahid's education details:\n${details}`,
      planet: "venus",
    };
  }

  // Future Mission & Career Roadmap
  if (question.includes("mission") || question.includes("roadmap") || question.includes("goal") || question.includes("career") || question.includes("future") || question.includes("experience")) {
    return {
      answer: `${PLANET_INFO.mars.title}: ${PLANET_INFO.mars.points.join(" ")}`,
      planet: "mars",
    };
  }

  // Certifications
  if (question.includes("certificate") || question.includes("certification") || question.includes("achievement")) {
    return {
      answer: `Shahid's verified certifications and job simulations:\n${PLANET_INFO.jupiter.items.join("\n")}`,
      planet: "jupiter",
    };
  }

  // Extra Curricular
  if (question.includes("activity") || question.includes("activities") || question.includes("badminton") || question.includes("japanese") || question.includes("sport")) {
    return {
      answer: `Beyond academics, Shahid's activities include Badminton Zonal Selection, AI & ML experimentation, collaborative project development, and ongoing Japanese (JLPT N5) preparation.`,
      planet: "saturn",
    };
  }

  // About
  if (question.includes("about") || question.includes("who is") || question.includes("profile") || question.includes("summary")) {
    return {
      answer: `${PROFILE.name} is an aspiring ${PROFILE.title} based in ${PROFILE.location}. ${PROFILE.summary}`,
      planet: "uranus",
    };
  }

  // Contact
  if (question.includes("contact") || question.includes("email") || question.includes("linkedin") || question.includes("github") || question.includes("instagram")) {
    return {
      answer: `You can connect with Shahid through:\nEmail: ${PROFILE.email}\nLinkedIn: ${PROFILE.linkedin}\nGitHub: ${PROFILE.github}\nInstagram: ${PROFILE.instagram}`,
      planet: "neptune",
    };
  }

  // Greeting
  if (question.includes("hello") || question.includes("hi") || question.includes("hey")) {
    return {
      answer: "Hello! Welcome to Shahid's Digital Universe. Ask me about his skills, education, projects, certifications, or career roadmap.",
      planet: "sun",
    };
  }

  return {
    answer: "I can help you explore Shahid's portfolio. Ask me about his skills, education, projects, certifications, activities, future mission, or contact details.",
    planet: null,
  };
}

// Chat API
app.post("/api/chat", (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter a question.",
    });
  }

  const result = getPortfolioAnswer(message);

  res.json({
    success: true,
    reply: result.answer,
    suggestedPlanet: result.planet,
  });
});

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
