import { useMemo, useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import PromptPreview from "./components/PromptPreview";

function App() {
  const [formData, setFormData] = useState({
    project: "New Design",
    bannerSize: "100 × 50 ซม.",
    business: "",
    businessType: "",
    useReference: false,
    referencePolicy: "optional",
    title: "",
    subtitle: "",
    products: "",
    style: "Luxury",
    colorTheme: "Black Gold",
    background: "Dark Luxury",
  });

  const prompt = useMemo(() => {
    const stylePrompt = {
      Luxury:
        "Premium luxury commercial advertising, elegant composition, cinematic lighting, premium typography.",
      Modern:
        "Modern commercial advertising, clean layout, bold typography, bright lighting.",
      Minimal:
        "Minimal design, clean white space, modern typography, soft lighting.",
      Premium:
        "Premium commercial design, rich visual hierarchy, elegant presentation.",
      Elegant:
        "Elegant luxury feeling, soft lighting, premium typography.",
      Bold:
        "Bold typography, high contrast, strong commercial impact.",
      Vintage:
        "Vintage commercial style, retro colors, classic typography.",
      Creative:
        "Creative advertising, dynamic composition, eye-catching artwork.",
        Nature:
        "Natural fresh fruit advertisement, vibrant fresh fruits, healthy lifestyle, realistic lighting, fresh market atmosphere, premium product photography.",
        Cafe:
        "Warm coffee shop atmosphere, cozy interior, premium coffee presentation, natural lighting, artisan coffee style.",
      "Street Food":
        "Thai street food advertising, bright colors, delicious food presentation.",
      Corporate:
        "Professional corporate branding, clean business layout.",
    };

    return `# MASTER VINYL PROMPT STUDIO V1

Create a professional commercial vinyl banner.

PROJECT
${formData.project}

BANNER SIZE
${formData.bannerSize}

BUSINESS
${formData.business}

MAIN TITLE
${formData.title}

SUBTITLE
${formData.subtitle}

PRODUCTS
${formData.products}

STYLE
${formData.style}

COLOR THEME
${formData.colorTheme}

BACKGROUND
${formData.background}

DESIGN REQUIREMENTS

${stylePrompt[formData.style]}

Color Theme : ${formData.colorTheme}

Background : ${formData.background}

• Ultra HD 8K
• CMYK Print Ready
• Premium Thai Typography
• High Readability
• Professional Composition
• No watermark
• Print Ready

Generate only the final finished artwork.`;
  }, [formData]);

  return (
    <div className="app">
      <Sidebar
        formData={formData}
        setFormData={setFormData}
        prompt={prompt}
      />

      <PromptPreview
        prompt={prompt}
      />
    </div>
  );
}

export default App;