require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch"); // v2

const app = express();
app.use(cors());
app.use(express.json());

// ----- API KEY -----
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error("❌ API_KEY is missing. Check your .env file!");
}

// ----- SERVE FRONTEND -----
app.use(express.static(__dirname));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// ----- CHAT ENDPOINT -----
app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message || "";

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY, // recommended way
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: userMessage }],
          },
        ],
      }),
    });

    const data = await response.json();
    console.log("Gemini response:", JSON.stringify(data, null, 2));

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return res.json({
        reply:
          "API Error: " + (data?.error?.message || "No text field in response"),
      });
    }

    res.json({ reply: text });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ reply: "Server error: " + err.message });
  }
});

// ----- START SERVER -----
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
