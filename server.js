import cors from "cors";
import express from "express";

const app = express();

app.use(cors());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  console.log("Origin:", req.headers.origin);
  next();
});
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "SAKSIT Graphic Studio API",
  });
});

app.get("/ping", (req, res) => {
  res.json({ ok: true });
});

app.post("/generate-image", async (req, res) => {
  const { prompt } = req.body;

  console.log("Generate Image Request");
  console.log(prompt);

  res.json({
    success: true,
    image:
      "https://placehold.co/1024x1024/png?text=SAKSIT+Graphic+Studio",
  });
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(
    `SAKSIT Graphic Studio API running on http://localhost:${PORT}`
  );
});
