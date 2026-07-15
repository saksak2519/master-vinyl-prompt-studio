export const HuggingFaceProvider = {
  id: "huggingface",
  generate: async () => {
    const apiKey = process.env.HF_API_KEY;

    if (!apiKey) {
      throw new Error("HF_API_KEY not configured");
    }

    throw new Error("Hugging Face implementation coming in M7.3");
  },
};
