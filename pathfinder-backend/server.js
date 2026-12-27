const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/quiz", require("./routes/quiz"));
app.use("/api/bookmark", require("./routes/bookmark"));
app.get("/api/health", (req, res) => res.json({
  ok: true,
  storage: mongoose.connection.readyState === 1 ? "mongodb" : "in-memory-demo (resets on restart)"
}));
// Serve frontend from repo root so one Render service hosts everything
// Serve only the 3 frontend files — never backend code or .env
for (const f of ["index.html", "script.js", "style.css"])
  app.get("/" + f, (req, res) => res.sendFile(path.join(__dirname, "..", f)));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "..", "index.html")));
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.error("MongoDB Error, falling back to in-memory demo:", err.message));
} else {
  console.log("No MONGO_URI set: in-memory demo mode");
}
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
