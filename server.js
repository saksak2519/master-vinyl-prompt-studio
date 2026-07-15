import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { InferenceClient } from "@huggingface/inference";
import process from "node:process";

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
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

const FALLBACK_IMAGE_DATA_URL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQABAA0A0L/BQAAAAABJRU5ErkJggg==";

const providerConfig = {
  openai: {
    name: "openai",
    endpoint: "https://api.openai.com/v1/images/generations",
    model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
    apiKey: OPENAI_API_KEY,
  },
  huggingface: {
    name: "huggingface",
    endpoint: process.env.HF_ENDPOINT || "https://api-inference.huggingface.co/models/runwayml/stable-diffusion-v1-5",
    model: process.env.HF_MODEL || "runwayml/stable-diffusion-v1-5",
    apiKey: HF_API_KEY,
  },
};

const providers = {
  openai: async (prompt) => {
    if (!OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY not configured");
    }

    const provider = providerConfig.openai;
    const requestUrl = provider.endpoint;
    const headers = {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    };

    const response = await fetch(requestUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: provider.model,
        prompt,
        size: "1024x1024",
        response_format: "b64_json",
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI request failed: ${response.status} ${errorText}`);
    }

    const payload = await response.json();
    const imageData = payload?.data?.[0];

    if (!imageData) {
      throw new Error("OpenAI returned no image data");
    }

    let arrayBuffer;
    let contentType = "image/png";

    if (imageData.b64_json) {
      const base64 = imageData.b64_json;
      arrayBuffer = Buffer.from(base64, "base64");
    } else if (imageData.url) {
      const imageResponse = await fetch(imageData.url);
      if (!imageResponse.ok) {
        throw new Error(`OpenAI image download failed: ${imageResponse.status}`);
      }
      arrayBuffer = Buffer.from(await imageResponse.arrayBuffer());
      contentType = imageResponse.headers.get("content-type") || contentType;
    } else {
      throw new Error("OpenAI response did not include a supported image payload");
    }

    return { contentType, arrayBuffer };
  },
  huggingface: async (prompt) => {
    if (!HF_API_KEY) {
      throw new Error("HF_API_KEY not configured");
    }

    const provider = providerConfig.huggingface;
    const modelName = provider.model;
    const client = new InferenceClient(HF_API_KEY);

    console.log("===== HF ENV =====");
    console.log("Node Version:", process.version);
    console.log("Platform:", process.platform);
    console.log("Fetch Available:", typeof fetch === "function");
    console.log("Model:", modelName);
    console.log("===== END HF ENV =====");

    const imageBlob = await client.textToImage({
      model: modelName,
      inputs: prompt,
    });

    const arrayBuffer = Buffer.from(await imageBlob.arrayBuffer());
    const contentType = imageBlob.type || "image/png";

    return { contentType, arrayBuffer };
  },
};

async function generateImage(provider, prompt) {
  const providerName = typeof provider === "string" ? provider.toLowerCase() : "openai";
  const fn = providers[providerName];

  if (!fn) {
    throw new Error(`Unknown provider: ${provider}`);
  }

  return await fn(prompt);
}

async function getProviderHealth(providerName = "openai") {
  const provider = providerConfig[providerName];

  if (!provider) {
    return {
      provider: providerName,
      ok: false,
      endpoint: null,
      model: null,
      apiKeyPresent: false,
      reachable: false,
      status: null,
      error: "Unknown provider",
    };
  }

  const apiKeyPresent = Boolean(provider.apiKey);
  const endpointUrl = new URL(provider.endpoint);
  const probeUrl = `${endpointUrl.protocol}//${endpointUrl.host}/`;

  let reachable = false;
  let status = null;
  let error = null;

  try {
    const probeResponse = await fetch(probeUrl, {
      method: "GET",
      headers: apiKeyPresent ? { Authorization: `Bearer ${provider.apiKey}` } : {},
    });

    reachable = probeResponse.ok;
    status = probeResponse.status;
  } catch (err) {
    error = err.message;
  }

  return {
    provider: provider.name,
    endpoint: provider.endpoint,
    model: provider.model,
    apiKeyPresent,
    reachable,
    status,
    error,
  };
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

const handleGenerateImage = async (req, res) => {
  const { provider = "openai", prompt } = req.body;

  console.log("Generate Image Request");
  console.log(prompt);

  let image = FALLBACK_IMAGE_DATA_URL;

  try {
    const result = await generateImage(provider, prompt);
    const { contentType, arrayBuffer } = result;
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString("base64");
    image = `data:${contentType};base64,${base64}`;

    console.log("========== HF DEBUG ==========");
    console.log("HTTP Status:", 200);
    console.log("Content-Type:", contentType);
    console.log("Buffer Size:", buffer.length);
    console.log("Base64 Length:", base64.length);
    console.log("Data URI Length:", image.length);
    console.log("==============================");
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }

  res.json({
    success: true,
    image,
  });
};

app.post("/api/generate-image", handleGenerateImage);
app.post("/generate-image", handleGenerateImage);

app.get("/api/provider-health", async (req, res) => {
  const health = await getProviderHealth();
  console.log("===== PROVIDER HEALTH =====");
  console.log("Provider:", health.provider);
  console.log("Endpoint:", health.endpoint);
  console.log("Model:", health.model);
  console.log("API Key Present:", health.apiKeyPresent);
  console.log("Reachable:", health.reachable);
  console.log("Status:", health.status);
  console.log("Error:", health.error);
  console.log("===== END PROVIDER HEALTH =====");
  res.json(health);
});

const PORT = 3001;

app.listen(PORT, () => {
  if (!HF_API_KEY) {
    console.log("Hugging Face API key not configured.");
  }

  console.log("Provider Configuration:", {
    provider: providerConfig.openai.name,
    endpoint: providerConfig.openai.endpoint,
    model: providerConfig.openai.model,
    apiKeyPresent: Boolean(providerConfig.openai.apiKey),
  });

  console.log(
    `SAKSIT Graphic Studio API running on http://localhost:${PORT}`
  );
});
