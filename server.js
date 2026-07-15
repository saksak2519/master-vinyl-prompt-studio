import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();

app.use(cors());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  console.log("Origin:", req.headers.origin);
  next();
});
app.use(express.json());

// ===== Environment Variables =====
const HF_API_KEY = process.env.HF_API_KEY || "";

// ===== OpenAI Configuration (Future) =====
// const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
// const client = {};
// TODO: Configure future OpenAI integration here.

const providers = {
  huggingface: async (prompt) => {
    throw new Error("Hugging Face implementation coming in M7.3");
  },
};

async function generateImage(provider, prompt) {
  const fn = providers[provider];

  if (!fn) {
    throw new Error("Unknown provider");
  }

  return await fn(prompt);
}

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "SAKSIT Graphic Studio API",
  });
});

app.get("/ping", (req, res) => {
  res.json({ ok: true });
});

app.post("/generate-image", async (req, res) => {
  const { prompt } = req.body;

  console.log("Generate Image Request");
  console.log(prompt);

  // TODO:
  // Replace mock image with OpenAI GPT Image API.
  res.json({
    success: true,
    image:
      "https://placehold.co/1024x1024/png?text=SAKSIT+Graphic+Studio",
  });
});

const PORT = 3001;

app.listen(PORT, () => {
  if (!HF_API_KEY) {
    console.log("Hugging Face API key not configured.");
  }

  console.log(
    `SAKSIT Graphic Studio API running on http://localhost:${PORT}`
  );
});
