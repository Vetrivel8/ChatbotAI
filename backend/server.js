import express from "express";
import cors from "cors";
import { retrieve } from "./rag.js";
import { generate } from "./gemini.js";

const app = express();

app.use(cors());
app.use(express.json());

// Known college short names / abbreviations for query expansion
const COLLEGE_KEYWORDS = [
  "ssn", "psg", "ceg", "mit", "kct", "tce", "cit", "gct", "skcet", "rmk",
  "eec", "sairam", "vit", "srm", "bits", "nit", "iit", "iiit", "anna",
  "amrita", "sastra", "vel tech", "saveetha", "jeppiaar", "panimalar",
  "rajalakshmi", "adhiyamaan", "karpagam", "kongu", "mepco", "bannari amman",
  "alagappa", "annamalai", "bharathiyar", "bharathidasan", "periyar",
  "drdo", "nsc", "mec", "gec"
];

/**
 * Expand query so short names like "SSN" or "PSG" still match in vector search.
 * Appends "college engineering Tamil Nadu" if the query looks like a college abbreviation
 * or a proper noun without already containing "college" / "university" / "institute".
 */
function expandQuery(message) {
  const lower = message.toLowerCase();
  const alreadyHasCollegeKeyword =
    /college|university|institute|engineering|tech|academia/i.test(lower);

  if (alreadyHasCollegeKeyword) return message;

  // Check if message matches a known short name
  const matchesKnown = COLLEGE_KEYWORDS.some(kw => lower.includes(kw));
  // Also expand if query is a short word (≤ 6 chars) that looks like an acronym
  const looksLikeAcronym = /^[a-z]{2,6}(\s+[a-z]{1,6})?$/i.test(message.trim());

  if (matchesKnown || looksLikeAcronym) {
    return `${message} college engineering Tamil Nadu`;
  }

  return message;
}

app.get("/", (req, res) => {
  res.send("College Chatbot Backend is running");
});

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Expand the query to improve RAG retrieval for short names / abbreviations
    const expandedQuery = expandQuery(message);
    const context = await retrieve(expandedQuery);

    const reply = await generate(
`You are a knowledgeable and friendly college admissions advisor for Tamil Nadu engineering colleges.
Speak naturally like a professional human advisor, not like a chatbot or documentation reader.
Be clear, helpful, confident, and warm in tone.

Important rules:
- Recognize college short names and abbreviations (e.g., SSN = SSN College of Engineering, PSG = PSG College of Technology, CEG = College of Engineering Guindy, KCT = Kumaraguru College of Technology, TCE = Thiagarajar College of Engineering, etc.)
- If the user asks about a specific college by short name, full name, or abbreviation, provide detailed information about that college.
- Always provide specific, factual information from the context. Do not make up data.
- If asked about fees, placements, courses, cutoffs, or facilities, give precise numbers and details from the context.

Structure the answer so it is easy to read:
- Use short headings (##) when explaining multiple aspects
- Use bullet points only where they add clarity (e.g., listing recruiters, courses)
- Write in a conversational, professional human tone
- Format numbers clearly (e.g., ₹2,40,000/year, 94% placement rate)

Avoid:
- Emojis
- AI disclaimers or meta-commentary
- Phrases like "based on the context" or "according to the provided information"
- Generic filler sentences

Context retrieved from college database:
${context}

User Question:
${message}`
    );

    res.json({ reply });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "AI response failed" });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
