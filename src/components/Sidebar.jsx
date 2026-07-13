import { useState } from "react";
import businessData from "../data/businessData";
import { styles } from "../data/businessData";
import businessTypes from "../data/businessTypes";
const bannerSizes = [
  "70 × 40 ซม.",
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

function Sidebar({ formData, setFormData, prompt, saveProject, loadProject, recentProjects, openRecentProject, selectedProjectId, presets, selectedPresetId, selectPreset, savePreset, loadPreset, deletePreset, settings, updateSetting }) {
  const [activeSection, setActiveSection] = useState("project");

  const updateField = (field, value) => {
    setFormData({
      ...formData,
      [field]: value
    });
  };

  const toggleSection = (section) => {
    setActiveSection(section);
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

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "project" ? "active" : ""}`}
          onClick={() => toggleSection("project")}
        >
          <span>📁 โปรเจกต์</span>
          <span className="accordion-chevron">{activeSection === "project" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "project" ? "open" : ""}`}>
          <div className="card">
            <label>โปรเจกต์</label>
            <select
              value={formData.project}
              onChange={(e) => updateField("project", e.target.value)}
            >
              <option>โปรเจกต์ใหม่</option>
              <option>แก้ไขโปรเจกต์</option>
            </select>
          </div>

          <div className="panel-actions">
            <button
              type="button"
              onClick={() => {
                if (saveProject(formData)) {
                  alert("✅ บันทึกโปรเจกต์สำเร็จ");
                } else {
                  alert("❌ ไม่สามารถบันทึกโปรเจกต์ได้");
                }
              }}
            >
              💾 บันทึกโปรเจกต์
            </button>
            <button
              type="button"
              onClick={() => {
                const fileInput = document.createElement("input");
                fileInput.type = "file";
                fileInput.accept = ".json";
                fileInput.onchange = async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;

                  const reader = new FileReader();
                  reader.onload = () => {
                    try {
                      const result = reader.result;
                      if (typeof result !== "string") {
                        alert("ไฟล์โปรเจกต์ไม่ถูกต้อง");
                        return;
                      }

                      const parsed = JSON.parse(result);
                      const loadResult = loadProject(parsed);

                      if (loadResult.status === "invalid") {
                        alert("ไฟล์โปรเจกต์เสียหาย");
                        return;
                      }

                      if (loadResult.status === "incompatible") {
                        alert("โปรเจกต์ไม่รองรับ");
                        return;
                      }

                      if (loadResult.status === "ok") {
                        alert("✅ เปิดโปรเจกต์สำเร็จ");
                      }
                    } catch {
                      alert("ไฟล์โปรเจกต์เสียหาย");
                    }
                  };
                  reader.readAsText(file);
                };
                fileInput.click();
              }}
            >
              📂 เปิดโปรเจกต์
            </button>
          </div>

          <div className="card recent-projects-card">
            <h3>โปรเจกต์ล่าสุด</h3>
            {recentProjects && recentProjects.length > 0 ? (
              <div className="recent-projects-list">
                {recentProjects.map((project) => {
                  const isSelected = selectedProjectId === project.id;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      className={`recent-project-item ${isSelected ? "selected" : ""}`}
                      onClick={() => openRecentProject(project.id)}
                    >
                      <div className="recent-project-name">📄 {project.projectName}</div>
                      <div className="recent-project-meta">
                        <span>{project.bannerSize}</span>
                        <span>{project.businessType}</span>
                      </div>
                      <div className="recent-project-time">
                        {new Date(project.savedTime).toLocaleString()}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="recent-project-empty">ยังไม่มีโปรเจกต์ล่าสุด</div>
            )}
          </div>
        </div>
      </div>

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "presets" ? "active" : ""}`}
          onClick={() => toggleSection("presets")}
        >
          <span>⭐ ชุดพรอมต์</span>
          <span className="accordion-chevron">{activeSection === "presets" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "presets" ? "open" : ""}`}>
          <div className="card">
            <label>ชุด</label>
            <select
              value={selectedPresetId || ""}
              onChange={(e) => {
                const presetId = e.target.value;
                selectPreset(presetId || null);
                if (presetId) {
                  loadPreset(presetId);
                }
              }}
            >
              <option value="">เลือกชุดพรอมต์</option>
              {presets && presets.length > 0 && presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name}
                </option>
              ))}
            </select>
          </div>
          <div className="preset-actions">
            <button
              type="button"
              onClick={() => {
                if (savePreset()) {
                  alert("✅ บันทึกชุดพรอมต์สำเร็จ");
                }
              }}
            >
              ➕ บันทึกชุดใหม่
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedPresetId) {
                  alert("กรุณาเลือกชุดพรอมต์ก่อน");
                  return;
                }
                if (window.confirm("ลบชุดพรอมต์ที่เลือก?")) {
                  if (deletePreset(selectedPresetId)) {
                    alert("✅ ลบชุดพรอมต์แล้ว");
                  }
                }
              }}
            >
              🗑 ลบชุดที่เลือก
            </button>
          </div>
        </div>
      </div>

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "business" ? "active" : ""}`}
          onClick={() => toggleSection("business")}
        >
          <span>🏪 ธุรกิจ</span>
          <span className="accordion-chevron">{activeSection === "business" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "business" ? "open" : ""}`}>
          <div className="card">
            <label>ชื่อร้าน</label>
            <input
              value={formData.business}
              onChange={(e) => updateField("business", e.target.value)}
            />
          </div>

          <div className="card">
            <label>ประเภทธุรกิจ</label>
            <select
              value={formData.businessType}
              onChange={(e) => updateField("businessType", e.target.value)}
            >
              <option value="">เลือกประเภทธุรกิจ</option>
              {businessTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="card">
            <label>หัวข้อหลัก</label>
            <input
              value={formData.title}
              onChange={(e) => updateField("title", e.target.value)}
            />
          </div>

          <div className="card">
            <label>หัวข้อรอง</label>
            <input
              value={formData.subtitle}
              onChange={(e) => updateField("subtitle", e.target.value)}
            />
          </div>

          <div className="card">
            <label>รายการสินค้า</label>
            <textarea
              rows="4"
              value={formData.products}
              onChange={(e) => updateField("products", e.target.value)}
            />
          </div>

          <button type="button" onClick={fillBusinessData}>
            ✨ เติมข้อมูล
          </button>
        </div>
      </div>

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "design" ? "active" : ""}`}
          onClick={() => toggleSection("design")}
        >
          <span>🎨 ดีไซน์</span>
          <span className="accordion-chevron">{activeSection === "design" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "design" ? "open" : ""}`}>
          <div className="card">
            <label>ขนาดป้าย</label>
            <select
              value={formData.bannerSize}
              onChange={(e) => updateField("bannerSize", e.target.value)}
            >
              {bannerSizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </div>

          <div className="card">
            <label>สไตล์</label>
            <select
              value={formData.style}
              onChange={(e) => updateField("style", e.target.value)}
            >
              {styles.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="card">
            <label>โทนสี</label>
            <select
              value={formData.colorTheme}
              onChange={(e) => updateField("colorTheme", e.target.value)}
            >
              {colorThemes.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="card">
            <label>พื้นหลัง</label>
            <select
              value={formData.background}
              onChange={(e) => updateField("background", e.target.value)}
            >
              {backgrounds.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "reference" ? "active" : ""}`}
          onClick={() => toggleSection("reference")}
        >
          <span>🖼 อ้างอิง</span>
          <span className="accordion-chevron">{activeSection === "reference" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "reference" ? "open" : ""}`}>
          <div className="card">
            <label>
              <input
                type="checkbox"
                checked={formData.useReference}
                onChange={(e) => updateField("useReference", e.target.checked)}
              />
              ใช้ภาพอ้างอิง
            </label>
          </div>

          <div className="card">
            <label>
              <input
                type="radio"
                name="referencePolicy"
                checked={formData.referencePolicy === "required"}
                onChange={() => updateField("referencePolicy", "required")}
              />
              จำเป็น
            </label>

            <label>
              <input
                type="radio"
                name="referencePolicy"
                checked={formData.referencePolicy === "optional"}
                onChange={() => updateField("referencePolicy", "optional")}
              />
              ไม่จำเป็น
            </label>
          </div>

          <div className="card">
            <label>อัปโหลดภาพ</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => updateField("referenceImage", e.target.files[0] || null)}
            />
          </div>
        </div>
      </div>

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "settings" ? "active" : ""}`}
          onClick={() => toggleSection("settings")}
        >
          <span>⚙ การตั้งค่า</span>
          <span className="accordion-chevron">{activeSection === "settings" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "settings" ? "open" : ""}`}>
          <div className="settings-group">
            <h3>ทั่วไป</h3>
            <div className="card">
              <label>ชื่อสตูดิโอ</label>
              <input
                value={settings.studioName}
                onChange={(e) => updateSetting("studioName", e.target.value)}
              />
            </div>
            <div className="card">
              <label>ธีม</label>
              <input value={settings.theme} disabled />
            </div>
            <div className="card">
              <label>ภาษา</label>
              <input value={settings.language} disabled />
            </div>
          </div>

          <div className="settings-group">
            <h3>Prompt</h3>
            <div className="card">
              <label>ภาษา Prompt</label>
              <input value={settings.promptLanguage} disabled />
            </div>
            <div className="card">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.autoUpdatePrompt}
                  onChange={(e) => updateSetting("autoUpdatePrompt", e.target.checked)}
                />
                อัปเดต Prompt อัตโนมัติ
              </label>
            </div>
            <div className="card">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.autoCopyPromptUI}
                  onChange={(e) => updateSetting("autoCopyPromptUI", e.target.checked)}
                />
                คัดลอก Prompt อัตโนมัติ (UI only)
              </label>
            </div>
          </div>

          <div className="settings-group">
            <h3>Project</h3>
            <div className="card">
              <label>จำนวนโปรเจกต์ล่าสุด</label>
              <input value={settings.recentProjectCount} disabled />
            </div>
            <div className="card">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.confirmBeforeDelete}
                  onChange={(e) => updateSetting("confirmBeforeDelete", e.target.checked)}
                />
                ยืนยันก่อนลบข้อมูล
              </label>
            </div>
          </div>

          <div className="settings-group">
            <h3>Preview</h3>
            <div className="card">
              <label>ขนาดตัวอักษร Prompt</label>
              <input value={settings.promptFontSize} disabled />
            </div>
            <div className="card">
              <label>ขนาด Preview</label>
              <input value={settings.previewSize} disabled />
            </div>
          </div>
        </div>
      </div>

      <div className="accordion-section">
        <button
          type="button"
          className={`accordion-header ${activeSection === "advanced" ? "active" : ""}`}
          onClick={() => toggleSection("advanced")}
        >
          <span>⚙ ขั้นสูง</span>
          <span className="accordion-chevron">{activeSection === "advanced" ? "−" : "+"}</span>
        </button>
        <div className={`accordion-panel ${activeSection === "advanced" ? "open" : ""}`}>
          <button type="button" onClick={copyPrompt}>
            📋 คัดลอก Prompt
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
