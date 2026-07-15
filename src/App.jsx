import { useMemo, useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import PromptPreview from "./components/PromptPreview";
import { getEngine } from "./engines";

const RECENT_PROJECTS_KEY = "saksitRecentProjects";
const PRESET_STORAGE_KEY = "saksitPromptPresets";
const SETTINGS_STORAGE_KEY = "saksitAppSettings";

const DEFAULT_SETTINGS = {
  studioName: "SAKSIT Graphic Studio",
  theme: "Dark",
  language: "ไทย",
  promptLanguage: "English",
  autoUpdatePrompt: false,
  autoCopyPromptUI: false,
  recentProjectCount: 10,
  confirmBeforeDelete: true,
  promptFontSize: 16,
  previewSize: "Large",
};

const loadSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

const saveSettings = (data) => {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore localStorage failures
  }
};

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

  const loadRecentProjects = () => {
    try {
      const raw = localStorage.getItem(RECENT_PROJECTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const loadPromptPresets = () => {
    try {
      const raw = localStorage.getItem(PRESET_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [recentProjects, setRecentProjects] = useState(() => loadRecentProjects());
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [presets, setPresets] = useState(() => loadPromptPresets());
  const [selectedPresetId, setSelectedPresetId] = useState(null);
  const [settings, setSettings] = useState(() => loadSettings());
  const [generatedImage, setGeneratedImage] = useState(null);

  const updateSetting = (field, value) => {
    const updatedSettings = { ...settings, [field]: value };
    setSettings(updatedSettings);
    saveSettings(updatedSettings);
  };

  const createRecentProjectId = () => {
    if (typeof window !== "undefined" && window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  };

  const saveProjectToFile = (data) => {
    try {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "master-prompt-project.json";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  };

  const saveProjectWithMetadata = (data) => {
    const success = saveProjectToFile(data);
    if (!success) {
      return false;
    }

    const projectName = data.project || "Untitled";
    const savedFormData = { ...data };
    delete savedFormData.referenceImage;
    const newEntry = {
      id: createRecentProjectId(),
      projectName,
      bannerSize: data.bannerSize || "",
      businessType: data.businessType || "",
      savedTime: new Date().toISOString(),
      savedFormData,
    };

    const updated = [newEntry, ...loadRecentProjects()].slice(0, 10);
    try {
      localStorage.setItem(RECENT_PROJECTS_KEY, JSON.stringify(updated));
      setRecentProjects(updated);
      setSelectedProjectId(newEntry.id);
    } catch {
      // ignore localStorage failures
    }

    return true;
  };

  const savePromptPresets = (items) => {
    try {
      localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(items));
      setPresets(items);
    } catch {
      // ignore localStorage failures
    }
  };

  const savePreset = () => {
    const presetName = window.prompt("Enter a preset name:");
    if (!presetName) {
      return false;
    }

    const trimmedName = presetName.trim();
    if (!trimmedName) {
      alert("Please enter a valid preset name.");
      return false;
    }

    const savedFormData = { ...formData };
    delete savedFormData.referenceImage;

    const preset = {
      id: createRecentProjectId(),
      name: trimmedName,
      savedTime: new Date().toISOString(),
      savedFormData,
    };

    const updated = [preset, ...loadPromptPresets()];
    savePromptPresets(updated);
    setSelectedPresetId(preset.id);
    return true;
  };

  const loadPreset = (presetId) => {
    if (!presetId) {
      return false;
    }

    const savedPresets = loadPromptPresets();
    const preset = savedPresets.find((item) => item.id === presetId);
    if (!preset) {
      return false;
    }

    setSelectedPresetId(presetId);
    setFormData({
      ...preset.savedFormData,
      referenceImage: null,
    });
    return true;
  };

  const deletePreset = (presetId) => {
    if (!presetId) {
      return false;
    }

    const savedPresets = loadPromptPresets();
    const updated = savedPresets.filter((item) => item.id !== presetId);
    savePromptPresets(updated);
    setSelectedPresetId(updated.length > 0 ? updated[0].id : null);
    return true;
  };

  const openRecentProject = (projectId) => {
    const savedProjects = loadRecentProjects();
    const project = savedProjects.find((item) => item.id === projectId);
    if (!project) {
      return;
    }

    setSelectedProjectId(projectId);
    setFormData({
      ...project.savedFormData,
      referenceImage: null,
    });
  };

  const loadProjectFromFile = (data) => {
    if (!data || typeof data !== "object") {
      return { status: "invalid" };
    }

    const requiredFields = [
      "project",
      "bannerSize",
      "business",
      "businessType",
      "title",
      "subtitle",
      "products",
      "style",
      "colorTheme",
      "background",
      "useReference",
      "referencePolicy",
    ];

    const hasRequiredFields = requiredFields.every((field) =>
      Object.prototype.hasOwnProperty.call(data, field)
    );

    if (!hasRequiredFields) {
      return { status: "incompatible" };
    }

    setFormData({
      ...data,
      referenceImage: data.referenceImage ?? null,
    });

    return { status: "ok" };
  };

  const prompt = useMemo(() => {
    const engine = getEngine("vinyl");

    // TODO:
    // Replace inline prompt generation with engine.buildPrompt()

    const stylePrompt = {
      Luxury:
        "Luxury commercial advertising with premium luxury branding, elegant composition, sophisticated typography, and rich gold accents. The layout is clean, high-resolution, and print-ready with balanced spacing and modern graphic design. Lighting is cinematic with soft shadows and reflections on polished materials, creating a premium visual hierarchy and ultra realistic luxury marketing design.",
      Modern:
        "Modern commercial advertising with a clean modern layout, minimalist composition, bold typography, and contemporary branding. The design uses balanced white space, high-resolution detail, and a clean layout with premium visual hierarchy. Lighting is realistic with crisp shadows and subtle reflections, material quality is polished, and the artwork feels ultra realistic and print-ready.",
      Minimal:
        "Minimal commercial design with restrained composition, elegant typography, balanced spacing, and premium branding. The clean layout emphasizes visual hierarchy and modern graphic design with subtle lighting, soft shadows, and refined material quality. High-resolution realism, print-ready polish, and commercial advertising clarity create an upscale minimalist presentation.",
      Premium:
        "Premium commercial advertising with graceful composition, refined typography, polished branding, and a clean modern layout. The artwork features strong visual hierarchy, premium lighting with soft shadows, subtle reflections, and high-quality materials. Ultra realistic rendering, high resolution, balanced spacing, and print-ready commercial appeal deliver upscale marketing design.",
      Elegant:
        "Elegant commercial advertising with sophisticated composition, premium typography, subtle gold accents, and refined branding. The layout is clean with a clear visual hierarchy, balanced spacing, and high-resolution detail. Lighting is soft and cinematic with gentle shadows and material reflections, producing an ultra realistic premium print-ready marketing design.",
      Bold:
        "Bold commercial advertising with powerful composition, strong typography, vibrant color harmony, and premium branding. The design uses a clean layout with balanced spacing and striking visual hierarchy. Lighting is dramatic with sharp shadows, polished material quality, and reflective highlights, delivering ultra realistic, high-resolution marketing impact.",
      Vintage:
        "Vintage commercial advertising with nostalgic composition, classic typography, premium branding, and warm color harmony. The layout is clean with clear visual hierarchy and balanced spacing that supports modern graphic design. Lighting is soft with subtle shadows and material texture, rendered ultra realistic and high resolution for print-ready commercial quality.",
      Retro:
        "Retro commercial advertising with bold composition, expressive typography, vibrant color harmony, and premium branding. The clean layout includes balanced spacing and strong visual hierarchy with modern graphic design touches. Lighting is dramatic with retro shadows and polished reflections on high-quality surfaces, producing ultra realistic print-ready advertising.",
      Creative:
        "Creative commercial advertising with dynamic composition, imaginative typography, eye-catching marketing design, and premium branding. The layout is clean, high-resolution, and balanced with strong visual hierarchy. Lighting is bold with dramatic shadows, material quality is elevated, and reflective highlights add ultra realistic print-ready polish.",
      Nature:
        "Nature-inspired commercial advertising with organic composition, refined typography, premium branding, and fresh color harmony. The clean layout has balanced spacing and clear visual hierarchy with modern graphic design. Lighting is natural with soft shadows, realistic material textures, and subtle reflections, yielding ultra realistic high-resolution print-ready quality.",
      Organic:
        "Organic commercial advertising with earthy composition, gentle typography, premium branding, and harmonious natural colors. The clean layout is balanced and modern, with clear visual hierarchy and sophisticated spacing. Lighting is warm with soft shadows, material quality feels tactile, and realistic rendering ensures high-resolution, print-ready commercial appeal.",
      Fresh:
        "Fresh commercial advertising with vibrant composition, modern typography, premium branding, and energetic color harmony. The clean layout uses balanced spacing and clear visual hierarchy for strong marketing impact. Lighting is bright with crisp shadows and subtle reflections, producing ultra realistic, high-resolution print-ready quality.",
      Healthy:
        "Healthy lifestyle commercial advertising with balanced composition, clean typography, premium branding, and nourishing color harmony. The clean layout features clear visual hierarchy, refined spacing, and modern graphic design. Lighting is natural with soft shadows and material highlights, creating ultra realistic, high-resolution print-ready quality.",
      Cafe:
        "Cafe commercial advertising with cozy composition, warm lighting, artisan typography, premium branding, and elegant menu design. The layout is clean with balanced spacing and strong visual hierarchy, highlighting premium cafe atmosphere. Shadows are soft, reflections are subtle on polished cups and surfaces, and ultra realistic rendering delivers high-resolution print-ready quality.",
      "Coffee Shop":
        "Coffee shop commercial advertising with inviting composition, warm lighting, premium branding, elegant typography, and sophisticated color harmony. The layout is clean with balanced spacing and clear visual hierarchy for marketing impact. Soft shadows and polished material reflections create ultra realistic high-resolution print-ready quality.",
      Bakery:
        "Bakery commercial advertising with freshly baked composition, soft warm lighting, premium bakery branding, and elegant typography. The clean layout has balanced spacing, strong visual hierarchy, and realistic textures on bread and pastries. Shadows are soft, reflections are subtle on glossy surfaces, and high-resolution render quality makes the design print-ready and ultra realistic.",
      Dessert:
        "Dessert commercial advertising with indulgent composition, premium typography, elegant branding, and rich color harmony. The clean layout is balanced with clear visual hierarchy and polished spacing. Lighting is soft with delicate shadows, reflections on glossy dessert surfaces add material quality, and ultra realistic high-resolution rendering delivers premium print-ready appeal.",
      Restaurant:
        "Restaurant commercial advertising with premium restaurant branding, delicious food styling, elegant composition, and refined typography. The clean layout uses balanced spacing and clear visual hierarchy to showcase fresh ingredients and luxurious dining. Lighting is cinematic with steam effects, soft shadows, and material reflections, producing ultra realistic high-resolution, print-ready marketing quality.",
      "Street Food":
        "Street food commercial advertising with vibrant Thai street food atmosphere, colorful composition, bold Thai typography, and energetic branding. The clean layout features balanced spacing and strong visual hierarchy with modern graphic design energy. Lighting is lively with natural shadows, reflections on sauces and fresh ingredients add material quality, and ultra realistic high-resolution rendering creates print-ready marketing appeal.",
      "Fast Food":
        "Fast food commercial advertising with energetic composition, bold typography, premium branding, and vivid color harmony. The clean layout has balanced spacing and a clear visual hierarchy that drives appetite and impact. Lighting is bright with crisp shadows, material surfaces are polished, and ultra realistic high-resolution rendering delivers premium print-ready quality.",
      "Fine Dining":
        "Fine dining commercial advertising with elegant composition, refined typography, premium restaurant branding, and rich color harmony. The clean layout is balanced with sophisticated spacing and high-end visual hierarchy. Lighting is cinematic with soft shadows and subtle reflections on silverware and glass, creating ultra realistic high-resolution print-ready quality.",
      Japanese:
        "Japanese commercial advertising with minimalist composition, elegant typography, premium branding, and serene color harmony. The clean layout is balanced with strong visual hierarchy and refined spacing. Lighting is soft with precise shadows, material surfaces are realistic, and ultra realistic high-resolution rendering delivers print-ready premium quality.",
      Korean:
        "Korean commercial advertising with modern composition, bold typography, premium branding, and vibrant color harmony. The clean layout uses balanced spacing and clear visual hierarchy for trendy visual impact. Lighting is crisp with soft shadows and polished reflections, producing ultra realistic high-resolution print-ready quality.",
      Chinese:
        "Chinese commercial advertising with refined composition, elegant typography, premium branding, and red-gold color harmony. The clean layout is balanced with clear visual hierarchy and premium festive styling. Lighting is warm with subtle shadows and reflective material accents, delivering ultra realistic high-resolution print-ready quality.",
      Italian:
        "Italian commercial advertising with classic composition, elegant typography, premium branding, and warm Mediterranean color harmony. The clean layout features balanced spacing and strong visual hierarchy. Lighting is natural with soft shadows and polished reflections, creating ultra realistic high-resolution print-ready quality.",
      "Thai Traditional":
        "Thai traditional commercial advertising with ornate composition, elegant typography, premium branding, and rich cultural color harmony. The clean layout is balanced with clear visual hierarchy and sophisticated spacing. Lighting is warm with soft shadows and reflective gold material quality, producing ultra realistic high-resolution print-ready quality.",
      Seafood:
        "Seafood commercial advertising with fresh composition, crisp typography, premium branding, and aquatic color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is bright with natural shadows and reflective water material quality, creating ultra realistic high-resolution print-ready quality.",
      BBQ:
        "BBQ commercial advertising with bold composition, rugged typography, premium branding, and smoky color harmony. The clean layout is balanced with clear visual hierarchy and strong spacing. Lighting is warm with dramatic shadows and material reflections on grilled surfaces, delivering ultra realistic high-resolution print-ready quality.",
      Fashion:
        "Fashion commercial advertising with sleek composition, elegant typography, premium branding, and refined color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is studio-perfect with soft shadows and reflective material quality, creating ultra realistic high-resolution print-ready fashion marketing.",
      Beauty:
        "Beauty commercial advertising with glamorous composition, luxurious typography, premium branding, and flattering color harmony. The clean layout is balanced with clear visual hierarchy and elegant spacing. Lighting is polished with soft shadows and glossy reflections, delivering ultra realistic high-resolution print-ready beauty marketing.",
      Cosmetics:
        "Cosmetics commercial advertising with refined composition, elegant typography, premium branding, and rich color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is soft with gentle shadows and glossy product reflections, creating ultra realistic high-resolution print-ready quality.",
      Jewelry:
        "Jewelry commercial advertising with luxurious composition, sophisticated typography, premium branding, and metallic color harmony. The clean layout is balanced with clear visual hierarchy and polished spacing. Lighting is dramatic with soft shadows and sparkling reflections, creating ultra realistic high-resolution print-ready quality.",
      Technology:
        "Technology commercial advertising with sleek composition, modern typography, premium branding, and high-tech color harmony. The clean layout is balanced with clear visual hierarchy and technical spacing. Lighting is crisp with subtle shadows and reflective surfaces, creating ultra realistic high-resolution print-ready quality.",
      Automotive:
        "Automotive commercial advertising with dynamic composition, bold typography, premium branding, and sleek color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is dramatic with sharp shadows and glossy reflections on metal surfaces, creating ultra realistic high-resolution print-ready quality.",
      "Real Estate":
        "Real estate commercial advertising with architectural composition, refined typography, premium branding, and modern color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is crisp with natural shadows and material reflections on glass and stone, creating ultra realistic high-resolution print-ready quality.",
      Medical:
        "Medical commercial advertising with clinical composition, modern typography, premium branding, and trustworthy color harmony. The clean layout is balanced with clear visual hierarchy and professional spacing. Lighting is bright with crisp shadows and matte material quality, creating ultra realistic high-resolution print-ready quality.",
      Dental:
        "Dental commercial advertising with clean composition, welcoming typography, premium branding, and fresh color harmony. The clean layout is balanced with strong visual hierarchy and hygienic spacing. Lighting is bright with soft shadows and polished reflections on dental surfaces, creating ultra realistic high-resolution print-ready quality.",
      Education:
        "Education commercial advertising with structured composition, academic typography, premium branding, and scholarly color harmony. The clean layout is balanced with clear visual hierarchy and professional spacing. Lighting is crisp with soft shadows and realistic material quality, creating ultra realistic high-resolution print-ready quality.",
      Travel:
        "Travel commercial advertising with expansive composition, elegant typography, premium branding, and adventurous color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is luminous with subtle shadows and scenic reflections, creating ultra realistic high-resolution print-ready quality.",
      Sports:
        "Sports commercial advertising with energetic composition, bold typography, premium branding, and vibrant color harmony. The clean layout is balanced with strong visual hierarchy and dynamic spacing. Lighting is dramatic with motion shadows and polished material reflections, creating ultra realistic high-resolution print-ready quality.",
      Fitness:
        "Fitness commercial advertising with athletic composition, modern typography, premium branding, and bold color harmony. The clean layout is balanced with clear visual hierarchy and confident spacing. Lighting is bright with defined shadows and polished reflections on fitness gear, creating ultra realistic high-resolution print-ready quality.",
      Kids:
        "Kids commercial advertising with playful composition, friendly typography, premium branding, and cheerful color harmony. The clean layout is balanced with clear visual hierarchy and fun spacing. Lighting is soft with gentle shadows and realistic material finishes, creating ultra realistic high-resolution print-ready quality.",
      Festival:
        "Festival commercial advertising with celebratory composition, vivid typography, premium branding, and festive color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is vibrant with soft shadows and reflective accents, creating ultra realistic high-resolution print-ready quality.",
      Christmas:
        "Christmas commercial advertising with festive composition, elegant typography, premium branding, and warm holiday color harmony. The clean layout is balanced with clear visual hierarchy and polished spacing. Lighting is warm with soft shadows and reflective ornaments, creating ultra realistic high-resolution print-ready quality.",
      "Chinese New Year":
        "Chinese New Year commercial advertising with celebratory composition, elegant typography, premium branding, and red-gold color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is warm with soft shadows and reflective metallic accents, creating ultra realistic high-resolution print-ready quality.",
      Songkran:
        "Songkran commercial advertising with joyful composition, bold typography, premium branding, and vibrant water-inspired color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is bright with natural shadows and reflective water surfaces, creating ultra realistic high-resolution print-ready quality.",
      Halloween:
        "Halloween commercial advertising with dramatic composition, expressive typography, premium branding, and moody color harmony. The clean layout is balanced with clear visual hierarchy and polished spacing. Lighting is atmospheric with deep shadows and subtle reflective accents, creating ultra realistic high-resolution print-ready quality.",
      Cyberpunk:
        "Cyberpunk commercial advertising with futuristic composition, bold typography, premium branding, and neon color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is electric with sharp shadows and glowing reflective surfaces, creating ultra realistic high-resolution print-ready quality.",
      Futuristic:
        "Futuristic commercial advertising with sleek composition, modern typography, premium branding, and advanced color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is crisp with subtle shadows and reflective materials, creating ultra realistic high-resolution print-ready quality.",
      Corporate:
        "Corporate commercial advertising with structured composition, professional typography, premium branding, and conservative color harmony. The clean layout is balanced with strong visual hierarchy and polished spacing. Lighting is crisp with soft shadows and matte reflective accents, creating ultra realistic high-resolution print-ready quality.",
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

  const handleGenerateImage = async (prompt) => {
    try {
      console.log("Sending request to API...");

      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const result = await response.json();
      console.log("API Response:", result);

      if (result.success === true) {
        console.log(result.image);
        setGeneratedImage(result.image);
      }
    } catch (error) {
      console.error(error);
      alert("Cannot connect to API Server");
    }
  };

  return (
    <div className="app">
      <Sidebar
        formData={formData}
        setFormData={setFormData}
        prompt={prompt}
        saveProject={saveProjectWithMetadata}
        loadProject={loadProjectFromFile}
        recentProjects={recentProjects}
        openRecentProject={openRecentProject}
        selectedProjectId={selectedProjectId}
        presets={presets}
        selectedPresetId={selectedPresetId}
        selectPreset={setSelectedPresetId}
        savePreset={savePreset}
        loadPreset={loadPreset}
        deletePreset={deletePreset}
        settings={settings}
        updateSetting={updateSetting}
      />

      <PromptPreview
        prompt={prompt}
        referenceImage={formData.referenceImage}
        bannerSize={formData.bannerSize}
        onGenerateImage={handleGenerateImage}
      />

      <div
        style={{
          position: "fixed",
          right: 20,
          bottom: 20,
          width: 240,
          height: 240,
          borderRadius: 12,
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
          background: "#111",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          color: "#fff",
          textAlign: "center",
          padding: 12,
        }}
      >
        {generatedImage ? (
          <img
            src={generatedImage}
            alt="Generated"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <div>ยังไม่ได้อัปโหลดภาพอ้างอิง</div>
        )}
      </div>
    </div>
  );
}

export default App;