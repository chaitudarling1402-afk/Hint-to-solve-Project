import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Resolve __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve front-end from 'public' folder
app.use(express.static(path.join(__dirname, "public")));

// API endpoint: dynamically generate steps based on question
app.post("/api/generate-steps", async (req, res) => {
  const { question } = req.body;

  const prompt = `
You are an interactive coding tutor. 

Given the following coding problem, generate a step-by-step learning guide in JSON.

Return JSON ONLY, in this exact format:

{
  "steps": [
    { "type": "intro", "content": "" },
    { "type": "quiz", "question": "", "options": [], "answer": "", "explanation": "" },
    { "type": "hint", "content": "", "followup": "" },
    { "type": "codeFill", "snippet": "", "answer": "" },
    { "type": "codeReveal", "code": "", "explanation": [] },
    { "type": "practice", "content": "" }
  ]
}

Fill all fields dynamically based on the coding question below:

${question}

Return only valid JSON. Do not include any text outside the JSON.
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    console.log("🔎 Gemini raw response:", JSON.stringify(data, null, 2));

    const stepsText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!stepsText) {
      return res.status(500).json({
        error: "No text returned by Gemini",
        raw: data,
      });
    }

    // ✅ Clean response (remove ```json or extra text)
    let cleanText = stepsText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    console.log("📝 Cleaned JSON string:", cleanText);

    let steps;
    try {
      steps = JSON.parse(cleanText);
    } catch (e) {
      console.error("❌ JSON parse error:", e.message);
      return res.status(500).json({
        error: "Gemini did not return valid JSON",
        raw: cleanText,
      });
    }

    // ✅ Normalize to always return { steps: [...] }
    const finalSteps = steps.steps || steps;

    if (!finalSteps || !Array.isArray(finalSteps)) {
      return res.status(500).json({
        error: "Invalid steps format",
        raw: steps,
      });
    }

    // ✅ Send correct format for frontend
    res.json({ steps: finalSteps });

  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ✅ Catch-all for frontend
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "start.html"));
});

app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
