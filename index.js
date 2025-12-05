import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ====== LOAD STRAIN DATABASE ======
const strains = [
  {
    name: "Northern Lights",
    type: "Indica",
    effects: ["sleep", "anxiety"],
    thc: "16–21%",
    cbd: "<1%",
    terpene: "Myrcene",
    profile: "Relaxing, sedating",
    dose: "2–5 mg edible or 1–2 puffs",
    notes: "Good for insomnia"
  },
  // Your full list of 50 strains goes here…
];
// ===================================

// AI RECOMMENDATION WEBHOOK
app.post("/recommend", async (req, res) => {
  try {
    const user = req.body;

    const prompt = `
You are BudBuddy AI, an expert cannabis guide.

User preferences:
- Goal: ${user.goal}
- Experience: ${user.experience}
- Format: ${user.format}
- THC sensitivity: ${user.sensitivity}

Here is the strain database:
${JSON.stringify(strains, null, 2)}

Choose the single best strain for the user and explain:
1) Why it fits their needs
2) THC/CBD details
3) Terpenes & effects
4) Beginner-safe dosing
5) Alternatives if needed

Respond in a friendly tone.
    `;

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    });

    res.json({
      recommendation: completion.choices[0].message.content
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "AI error" });
  }
});

// SERVER START
app.listen(3000, () => {
  console.log("BudBuddy AI backend running on port 3000");
});
