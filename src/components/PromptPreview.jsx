import { useEffect, useState } from "react";

function PromptPreview({
  prompt,
  referenceImage,
  bannerSize,
  onGenerateImage,
}) {
  const [buttonText, setButtonText] = useState("คัดลอก Prompt");

  const previewUrl = referenceImage
    ? URL.createObjectURL(referenceImage)
    : null;

  const previewAspectRatio = (() => {
    const size = bannerSize || "100 × 50 ซม.";
    const match = size.match(/(\d+(?:\.\d+)?)\s*×\s*(\d+(?:\.\d+)?)/);

    if (!match) {
      return "100 / 50";
    }

    const width = Number(match[1]);
    const height = Number(match[2]);

    return height > 0 ? `${width} / ${height}` : "100 / 50";
  })();

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setButtonText("คัดลอกแล้ว!");

      setTimeout(() => {
        setButtonText("คัดลอก Prompt");
      }, 2000);
    } catch {
      alert("คัดลอก Prompt ไม่สำเร็จ");
    }
  };

  const handleGenerateImage = () => {
    if (onGenerateImage) {
      onGenerateImage(prompt);
    }
  };

  return (
    <main className="preview">
      <section className="reference-preview">
        <div
          className="reference-container"
          style={{ aspectRatio: previewAspectRatio }}
        >
          {previewUrl ? (
            <img
              className="reference-img"
              src={previewUrl}
              alt="ภาพอ้างอิง"
            />
          ) : (
            <div className="reference-placeholder">
              ยังไม่ได้อัปโหลดภาพอ้างอิง
            </div>
          )}
        </div>
      </section>

      <section className="prompt-section">
        <textarea value={prompt} readOnly />

        <div className="prompt-actions">
          <button
            className="copy-button"
            onClick={handleCopyPrompt}
          >
            {buttonText}
          </button>

          <button
            className="copy-button"
            type="button"
            onClick={handleGenerateImage}
          >
            Generate Image
          </button>
        </div>

        <div className="preview-footer">
          ขับเคลื่อนโดย
          <br />
          SAKSIT Graphic Studio
        </div>
      </section>
    </main>
  );
}

export default PromptPreview;