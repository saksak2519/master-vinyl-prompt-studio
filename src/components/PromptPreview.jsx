import { useState } from "react";

function PromptPreview({ prompt }) {
  const [buttonText, setButtonText] = useState("Copy Prompt");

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

      <h2>
        MASTER PROMPT STUDIO V1.0
      </h2>

      <textarea
        value={prompt}
        readOnly
      />

      <button onClick={handleCopyPrompt}>
        {buttonText}
      </button>

    </main>
  );

}

export default PromptPreview;