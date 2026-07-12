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
    referencePolicy: "required",
    referenceImage: null,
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
      Retro:
        "Retro 70s-80s inspired design, nostalgic colors, classic advertising aesthetic.",
      Creative:
        "Creative advertising, dynamic composition, eye-catching artwork.",
      Nature:
        "Natural fresh fruit advertisement, vibrant fresh fruits, healthy lifestyle, realistic lighting, fresh market atmosphere, premium product photography.",
      Organic:
        "Organic natural products design, earthy tones, sustainable materials aesthetic, eco-friendly branding.",
      Fresh:
        "Fresh and vibrant design, bright colors, energetic composition, youthful appeal.",
      Healthy:
        "Healthy lifestyle branding, wellness focus, nutritious product presentation, natural ingredients emphasis.",
      Cafe:
        "Warm coffee shop atmosphere, cozy interior, premium coffee presentation, natural lighting, artisan coffee style.",
      "Coffee Shop":
        "Professional coffee shop branding, café ambiance, espresso culture aesthetic, warm brown tones.",
      Bakery:
        "Artisan bakery style, warm golden tones, fresh baked goods presentation, inviting home-style warmth.",
      Dessert:
        "Sweet dessert advertisement, colorful confectionery, indulgent presentation, premium pastry styling.",
      Restaurant:
        "Fine dining restaurant style, upscale presentation, sophisticated plating, ambient lighting.",
      "Street Food":
        "Thai street food advertising, bright colors, delicious food presentation.",
      "Fast Food":
        "Fast food commercial style, vibrant colors, quick service appeal, dynamic composition.",
      "Fine Dining":
        "Upscale fine dining presentation, elegant plating, sophisticated ambiance, luxury restaurant aesthetic.",
      Japanese:
        "Japanese design style, minimalist aesthetics, zen composition, traditional cultural elements.",
      Korean:
        "Korean modern design, bold vibrant colors, K-beauty aesthetic, contemporary styling.",
      Chinese:
        "Traditional Chinese design, red and gold elements, festive aesthetics, cultural symbols.",
      Italian:
        "Italian Mediterranean style, warm earthy tones, rustic elegance, Old World charm.",
      "Thai Traditional":
        "Traditional Thai design, ornate patterns, golden elements, temple-inspired aesthetics.",
      Seafood:
        "Seafood restaurant branding, fresh ocean presentation, aquatic color palette, maritime theme.",
      BBQ:
        "BBQ restaurant style, smoky atmosphere, charred grilled presentation, bold rustic aesthetic.",
      Fashion:
        "High fashion commercial design, trendy styling, upscale boutique presentation, runway aesthetic.",
      Beauty:
        "Beauty and cosmetics branding, glamorous presentation, professional makeup artistry, luxurious appeal.",
      Cosmetics:
        "Professional cosmetics advertisement, product showcase lighting, beauty aesthetic, premium brand positioning.",
      Jewelry:
        "Luxury jewelry design, precious metals showcase, elegant minimalism, high-end retail aesthetic.",
      Technology:
        "Tech-forward design, modern digital aesthetic, clean professional layout, innovation emphasis.",
      Automotive:
        "Automotive commercial style, sleek modern vehicles, dynamic action composition, performance highlight.",
      "Real Estate":
        "Real estate property marketing, architectural focus, professional property showcase, premium building aesthetic.",
      Medical:
        "Medical professional branding, healthcare trust aesthetic, clean sterile design, professional credibility.",
      Dental:
        "Dental clinic branding, bright welcoming design, professional healthcare aesthetic, trust-building presentation.",
      Education:
        "Educational institution branding, academic professional style, learning-focused design, institutional credibility.",
      Travel:
        "Travel and tourism marketing, scenic destination showcase, wanderlust aesthetic, adventure inspiration.",
      Sports:
        "Sports and athletics branding, dynamic action composition, energetic presentation, performance emphasis.",
      Fitness:
        "Fitness and wellness branding, athletic aesthetic, gym culture presentation, health-focused design.",
      Kids:
        "Kids and children's branding, playful colors, fun typography, child-friendly aesthetic.",
      Festival:
        "Festival event marketing, vibrant celebratory design, festive atmosphere, party aesthetic.",
      Christmas:
        "Christmas holiday design, festive red and gold, winter atmosphere, holiday cheer aesthetic.",
      "Chinese New Year":
        "Lunar New Year design, red and gold traditional colors, prosperity symbolism, festive celebration style.",
      Songkran:
        "Thai Songkran festival design, water splash aesthetic, vibrant celebratory style, traditional Thai celebration.",
      Halloween:
        "Halloween festive design, spooky atmospheric style, gothic color palette, seasonal holiday aesthetic.",
      Cyberpunk:
        "Cyberpunk futuristic design, neon glowing colors, dystopian aesthetic, high-tech atmosphere.",
      Futuristic:
        "Futuristic forward-thinking design, cutting-edge technology aesthetic, modern innovation style, tomorrow's world vision.",
      Corporate:
        "Professional corporate branding, clean business layout.",
    };

    const referenceImageSection = formData.useReference
      ? `REFERENCE IMAGE
${
  formData.referenceImage
    ? formData.referencePolicy === "required"
      ? `- A reference image has been uploaded.
- You MUST use the uploaded image.
- Do NOT replace the uploaded subject.
- Do NOT search the web or use stock photos.
- Preserve branding, products, layout and composition from the uploaded image.`
      : `- A reference image has been uploaded.
- Use it only as a visual reference.
- Composition may be redesigned.
- Preserve the overall branding.`
    : "No reference image uploaded."
}

`
      : "";

    return `# MASTER VINYL PROMPT STUDIO V1

    CRITICAL REQUIREMENT:
Use ONLY the uploaded image/data for this project.
Do not search the web or use any stock photos/generic templates from your library.
Strictly use the provided asset. I have uploaded an image.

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

${referenceImageSection}DESIGN REQUIREMENTS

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