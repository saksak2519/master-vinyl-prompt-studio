function PromptPreview({ prompt }) {

  return (
    <main className="preview">

      <h2>
        MASTER PROMPT STUDIO V1.0
      </h2>

      <textarea
        value={prompt}
        readOnly
      />

    </main>
  );

}

export default PromptPreview;