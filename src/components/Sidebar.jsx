import businessData from "../data/businessData";
import { styles } from "../data/businessData";
import businessTypes from "../data/businessTypes";
const bannerSizes = [
  "100 × 50 ซม.",
  "100 × 60 ซม.",
  "120 × 60 ซม.",
  "120 × 80 ซม.",
  "150 × 60 ซม.",
  "150 × 80 ซม.",
  "200 × 60 ซม.",
  "200 × 80 ซม.",
  "200 × 100 ซม.",
  "300 × 80 ซม.",
  "300 × 100 ซม."
];

const colorThemes = [
  "Black Gold",
  "Red Black",
  "Blue White",
  "Green Gold",
  "Orange Black",
  "Purple Gold",
  "White Gold",
  "Dark Blue",
  "Black Red",
  "Luxury Brown"
];

const backgrounds = [
  "Dark Luxury",
  "Concrete Wall",
  "White Studio",
  "Wood Texture",
  "Brick Wall",
  "Marble Wall",
  "Luxury Gradient",
  "Premium Restaurant",
  "Modern Interior",
  "Outdoor Market"
];

function Sidebar({ formData, setFormData, prompt }) {

  const updateField = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };
const fillBusinessData = () => {

  if (!formData.businessType) {
    alert("กรุณาเลือก Business Type ก่อน");
    return;
  }

  const data = businessData[formData.businessType];

  if (!data) return;

  setFormData({
    ...formData,

    title: data.title,
    subtitle: data.subtitle,
    products: data.products,

    style: data.style,
    colorTheme: data.colorTheme,
    background: data.background,
  });

};
  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      alert("✅ Prompt copied successfully");
    } catch {
      alert("❌ Copy failed");
    }
  };

  return (
    <aside className="sidebar">

      <h1 className="logo">
        ศักดิ์สิทธิ์กราฟฟิกดีไซน์
      </h1>

      <div className="card">

        <h3>Reference Mode</h3>

        <label>
          <input
            type="checkbox"
            checked={formData.useReference}
            onChange={(e) =>
              updateField("useReference", e.target.checked)
            }
          />

          Use Reference Image

        </label>

        <br />

        <label>

          <input
            type="radio"
            name="referencePolicy"
            checked={formData.referencePolicy === "required"}
            onChange={() =>
              updateField("referencePolicy", "required")
            }
          />

          Required

        </label>

        <br />

        <label>

          <input
            type="radio"
            name="referencePolicy"
            checked={formData.referencePolicy === "optional"}
            onChange={() =>
              updateField("referencePolicy", "optional")
            }
          />

          Optional

        </label>

        <br />

        <label>
          Upload Image
          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              updateField("referenceImage", e.target.files[0] || null)
            }
          />
        </label>

      </div>

      <div className="card">
        <label>Project</label>
        <select
          value={formData.project}
          onChange={(e)=>updateField("project",e.target.value)}
        >
          <option>New Design</option>
          <option>Edit Design</option>
        </select>
      </div>

      <div className="card">
        <label>Banner Size</label>
        <select
          value={formData.bannerSize}
          onChange={(e)=>updateField("bannerSize",e.target.value)}
        >
          {bannerSizes.map(size=>(
            <option key={size}>{size}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <label>Business Name</label>

        <input
          value={formData.business}
          onChange={(e)=>updateField("business",e.target.value)}
        />
      </div>
      <div className="card">
  <label>Business Type</label>

  <select
    value={formData.businessType}
    onChange={(e) => updateField("businessType", e.target.value)}
  >
    <option value="">
      เลือกประเภทธุรกิจ
    </option>

    {businessTypes.map((type) => (
      <option key={type} value={type}>
        {type}
      </option>
    ))}
  </select>
</div>

      <div className="card">
        <label>Main Title</label>
        <input
          value={formData.title}
          onChange={(e)=>updateField("title",e.target.value)}
        />
      </div>

      <div className="card">
        <label>Subtitle</label>
        <input
          value={formData.subtitle}
          onChange={(e)=>updateField("subtitle",e.target.value)}
        />
      </div>

      <div className="card">
        <label>Products</label>
        <textarea
          rows="4"
          value={formData.products}
          onChange={(e)=>updateField("products",e.target.value)}
        />
      </div>

      <div className="card">
        <label>Style</label>
        <select
          value={formData.style}
          onChange={(e)=>updateField("style",e.target.value)}
        >
          {styles.map(item=>(
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <label>Color Theme</label>
        <select
          value={formData.colorTheme}
          onChange={(e)=>updateField("colorTheme",e.target.value)}
        >
          {colorThemes.map(item=>(
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="card">
        <label>Background</label>
        <select
          value={formData.background}
          onChange={(e)=>updateField("background",e.target.value)}
        >
          {backgrounds.map(item=>(
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
<button
  onClick={fillBusinessData}
>
  ✨ เติมข้อมูล
</button>
      <button onClick={copyPrompt}>
        📋 Copy Prompt
      </button>

    </aside>
  );
}

export default Sidebar;