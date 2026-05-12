import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

router.post("/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    console.log("PROMPT:", prompt);
    console.log("KEY:", process.env.GROQ_API_KEY); // 👈 ADD

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b", // 👈 CHANGE MODEL
          messages: [{ role: "user", content: prompt }]
        })
      }
    );

    const text = await response.text();
    console.log("RAW RESPONSE:", text); // 👈 ADD

    const data = JSON.parse(text);

    console.log("FULL GROQ DATA:", data);

if (data.choices && data.choices.length > 0) {
  res.json({
    result: data.choices[0].message.content
  });
} else {
  res.json({
    result: data.error?.message || JSON.stringify(data)
  });
}

  } catch (err) {
    console.error("AI ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;