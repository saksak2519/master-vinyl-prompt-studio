import { useEffect, useState } from "react";

function PromptPreview({ prompt, referenceImage, bannerSize }) {
  const [buttonText, setButtonText] = useState("Copy Prompt");

  const previewUrl = referenceImage ? URL.createObjectURL(referenceImage) : null;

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
      setButtonText("Copied!");
      setTimeout(() => {
        setButtonText("Copy Prompt");
      }, 2000);
    } catch {
      alert("Failed to copy prompt");
    }
  };

  return (
    <main className="preview">
      <header className="preview-header">
        <div className="app-version" style={{ fontSize: "16px", marginBottom: "12px" }}>V1.0</div>
        <div className="app-title">SAKSIT Graphic Studio</div>
        <div className="header-divider" />
      </header>

      <section className="reference-preview">
        <label className="reference-label">Reference Image</label>
        <div className="reference-container" style={{ aspectRatio: previewAspectRatio }}>
          {previewUrl ? (
            <img className="reference-img" src={previewUrl} alt="Reference" />
          ) : (
            <div className="reference-placeholder">
              No reference image uploaded.
            </div>
          )}
        </div>
      </section>

      <section className="prompt-section">
        <div className="prompt-heading">
          <div className="prompt-title">SAKSIT Graphic Studio</div>
          <div className="prompt-sub">Commercial AI Prompt Engine</div>
          <div className="prompt-version">Version 1.0</div>
        </div>

        <textarea value={prompt} readOnly />

        <div className="prompt-actions">
          <button className="copy-button" onClick={handleCopyPrompt}>{buttonText}</button>
        </div>

        <div className="preview-footer">Powered by<br/>SAKSIT Graphic Studio</div>
      </section>
    </main>
  );

}

export default PromptPreview;